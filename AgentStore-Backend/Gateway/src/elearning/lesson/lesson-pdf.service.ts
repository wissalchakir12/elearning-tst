import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import * as path from 'node:path';
import { PrismaService } from '../prisma/prisma.service';
import { ProgressService } from '../progress/progress.service';
import { R2StorageService } from '../storage/r2-storage.service';
import { validateLessonPdfBuffer } from '../storage/lesson-pdf-upload';
import {
  LessonAccessService,
  type LessonViewer,
} from './lesson-access.service';
import {
  logPdfDeleteFailed,
  logPdfPresignFailed,
  logPdfUploadFailed,
} from '../observability/pdf-log';

const PDF_MIME = 'application/pdf';

@Injectable()
export class LessonPdfService {
  private readonly logger = new Logger(LessonPdfService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly r2: R2StorageService,
    private readonly lessonAccess: LessonAccessService,
    private readonly progressService: ProgressService,
  ) {}

  /** When PDF attachments change, recompute lesson-level completion for affected learners. */
  private async recomputeAllProgressForLesson(lessonId: string) {
    const rows = await this.prisma.progress.findMany({
      where: { lessonId },
      select: { userId: true },
    });
    const userIds = [...new Set(rows.map((r) => r.userId))];
    await Promise.all(
      userIds.map((userId) =>
        this.progressService.refreshLessonCompletion(userId, lessonId),
      ),
    );
  }

  private async ensureLessonExists(lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true },
    });
    if (!lesson) throw new NotFoundException('Lesson not found');
  }

  private titleFromUpload(
    originalname: string | undefined,
    explicitTitle?: string,
  ): string {
    const t = explicitTitle?.trim();
    if (t) return t;
    const name = originalname?.trim();
    if (!name) return 'Document';
    const base = path.basename(name, path.extname(name));
    const cleaned = base.replace(/_+/g, ' ').trim();
    return cleaned || 'Document';
  }

  private async nextSortOrder(lessonId: string): Promise<number> {
    const agg = await this.prisma.lessonPdfDocument.aggregate({
      where: { lessonId },
      _max: { sortOrder: true },
    });
    return (agg._max.sortOrder ?? -1) + 1;
  }

  /**
   * Create: upload to fixed key, then insert DB; rollback R2 if DB fails.
   */
  async createDocument(params: {
    lessonId: string;
    file: Express.Multer.File | undefined;
    title?: string;
    sortOrder?: number;
  }) {
    await this.ensureLessonExists(params.lessonId);
    const buf = validateLessonPdfBuffer(params.file);

    const documentId = randomUUID();
    const storageKey = R2StorageService.lessonPdfKey(
      params.lessonId,
      documentId,
    );
    const sortOrder =
      params.sortOrder !== undefined
        ? params.sortOrder
        : await this.nextSortOrder(params.lessonId);
    const title = this.titleFromUpload(params.file?.originalname, params.title);

    try {
      await this.r2.putObject(storageKey, buf, PDF_MIME, buf.length);
    } catch (e) {
      logPdfUploadFailed(
        this.logger,
        {
          lessonId: params.lessonId,
          documentId,
          storageKey,
          phase: 'put_object',
        },
        e,
      );
      throw e;
    }

    try {
      const created = await this.prisma.lessonPdfDocument.create({
        data: {
          id: documentId,
          lessonId: params.lessonId,
          storageKey,
          title,
          mimeType: PDF_MIME,
          sizeBytes: buf.length,
          sortOrder,
        },
        select: this.adminListSelect,
      });
      await this.recomputeAllProgressForLesson(params.lessonId);
      return created;
    } catch (e) {
      logPdfUploadFailed(
        this.logger,
        {
          lessonId: params.lessonId,
          documentId,
          storageKey,
          phase: 'db_create',
        },
        e,
      );
      try {
        await this.r2.deleteObject(storageKey);
      } catch (cleanupErr) {
        logPdfDeleteFailed(
          this.logger,
          {
            lessonId: params.lessonId,
            documentId,
            storageKey,
            context: 'create_rollback',
            bestEffort: true,
          },
          cleanupErr,
        );
      }
      throw e;
    }
  }

  /**
   * Replace file: upload to pending key → transaction DB → delete old key (best effort).
   * On failure before DB commit: delete pending key.
   */
  async replaceDocumentFile(params: {
    lessonId: string;
    documentId: string;
    file: Express.Multer.File | undefined;
  }) {
    await this.ensureLessonExists(params.lessonId);
    const buf = validateLessonPdfBuffer(params.file);

    const existing = await this.prisma.lessonPdfDocument.findFirst({
      where: { id: params.documentId, lessonId: params.lessonId },
    });
    if (!existing) {
      throw new NotFoundException('PDF document not found for this lesson');
    }

    const oldKey = existing.storageKey;
    const pendingToken = randomUUID();
    const newKey = R2StorageService.lessonPdfPendingKey(
      params.lessonId,
      params.documentId,
      pendingToken,
    );

    await this.r2.putObject(newKey, buf, PDF_MIME, buf.length);

    try {
      await this.prisma.$transaction(async (tx) => {
        const current = await tx.lessonPdfDocument.findFirst({
          where: { id: params.documentId, lessonId: params.lessonId },
        });
        if (!current) {
          throw new NotFoundException('PDF document not found for this lesson');
        }
        await tx.lessonPdfDocument.update({
          where: { id: params.documentId },
          data: {
            storageKey: newKey,
            sizeBytes: buf.length,
            mimeType: PDF_MIME,
          },
        });
      });
    } catch (e) {
      try {
        await this.r2.deleteObject(newKey);
      } catch (cleanupErr) {
        logPdfDeleteFailed(
          this.logger,
          {
            lessonId: params.lessonId,
            documentId: params.documentId,
            storageKey: newKey,
            context: 'replace_rollback_pending',
            bestEffort: true,
          },
          cleanupErr,
        );
      }
      throw e;
    }

    if (oldKey !== newKey) {
      try {
        await this.r2.deleteObject(oldKey);
      } catch (cleanupErr) {
        logPdfDeleteFailed(
          this.logger,
          {
            lessonId: params.lessonId,
            documentId: params.documentId,
            storageKey: oldKey,
            context: 'replace_old_key_cleanup',
            bestEffort: true,
          },
          cleanupErr,
        );
      }
    }

    const updated = await this.prisma.lessonPdfDocument.findFirst({
      where: { id: params.documentId, lessonId: params.lessonId },
      select: this.adminListSelect,
    });
    if (!updated) {
      throw new InternalServerErrorException(
        'PDF document missing after successful replace.',
      );
    }
    return updated;
  }

  /** Update title / sort order only (no file). */
  async updateMetadata(
    lessonId: string,
    documentId: string,
    body: { title?: string; sortOrder?: number },
  ) {
    await this.ensureLessonExists(lessonId);
    const hasTitle = body.title !== undefined;
    const title = body.title?.trim();
    if (hasTitle && !title) {
      throw new BadRequestException('title cannot be empty');
    }
    const hasSort = body.sortOrder !== undefined;
    if (
      hasSort &&
      (!Number.isFinite(body.sortOrder) ||
        !Number.isInteger(Number(body.sortOrder)))
    ) {
      throw new BadRequestException('sortOrder must be an integer');
    }

    try {
      return await this.prisma.lessonPdfDocument.update({
        where: { id: documentId, lessonId },
        data: {
          ...(hasTitle ? { title: title! } : {}),
          ...(hasSort ? { sortOrder: body.sortOrder as number } : {}),
        },
        select: this.adminListSelect,
      });
    } catch {
      throw new NotFoundException('PDF document not found for this lesson');
    }
  }

  /** Single row for admin list shape (verifies lesson ownership). */
  async getAdminListRow(lessonId: string, documentId: string) {
    await this.ensureLessonExists(lessonId);
    const row = await this.prisma.lessonPdfDocument.findFirst({
      where: { id: documentId, lessonId },
      select: this.adminListSelect,
    });
    if (!row) {
      throw new NotFoundException('PDF document not found for this lesson');
    }
    return row;
  }

  async listDocumentsForAdmin(lessonId: string) {
    await this.ensureLessonExists(lessonId);
    return this.prisma.lessonPdfDocument.findMany({
      where: { lessonId },
      orderBy: { sortOrder: 'asc' },
      select: this.adminListSelect,
    });
  }

  /**
   * Learner (or admin preview): same lesson visibility as {@link LessonService.getLessonById}
   * (lesson must exist). Returns presigned GET only — never exposes storageKey.
   */
  async getLearnerPresignedUrl(
    viewer: LessonViewer,
    lessonId: string,
    documentId: string,
    download: boolean,
  ): Promise<{ url: string; expiresAt: string }> {
    await this.lessonAccess.assertCanViewLesson(viewer, lessonId);

    const doc = await this.prisma.lessonPdfDocument.findFirst({
      where: { id: documentId, lessonId },
      select: { title: true, storageKey: true },
    });
    if (!doc) {
      throw new NotFoundException('PDF document not found for this lesson');
    }

    const ttl = this.r2.defaultPresignedUrlTtlSeconds();
    const disposition = download
      ? `attachment; filename="${this.safeAttachmentFilename(doc.title)}"`
      : undefined;

    let url: string;
    try {
      url = await this.r2.getPresignedGetUrl(doc.storageKey, ttl, {
        ...(disposition ? { responseContentDisposition: disposition } : {}),
      });
    } catch (e) {
      logPdfPresignFailed(
        this.logger,
        {
          lessonId,
          documentId,
          userId: viewer.id,
          role: String(viewer.role),
          download,
        },
        e,
      );
      throw e;
    }

    return {
      url,
      expiresAt: new Date(Date.now() + ttl * 1000).toISOString(),
    };
  }

  /** ASCII-safe single filename for Content-Disposition (no path, no quotes). */
  private safeAttachmentFilename(title: string): string {
    const base = title.replace(/\.pdf$/i, '').trim() || 'document';
    const ascii = base
      .replace(/[^\x20-\x7E]+/g, '_')
      .replace(/["\\]/g, '')
      .replace(/[/\s]+/g, ' ')
      .trim()
      .slice(0, 120);
    const name = (ascii || 'document') + '.pdf';
    return name;
  }

  /**
   * Delete: drop R2 object (idempotent), then DB row.
   */
  async removeDocument(lessonId: string, documentId: string) {
    await this.ensureLessonExists(lessonId);
    const doc = await this.prisma.lessonPdfDocument.findFirst({
      where: { id: documentId, lessonId },
    });
    if (!doc) {
      throw new NotFoundException('PDF document not found for this lesson');
    }

    try {
      await this.r2.deleteObject(doc.storageKey);
    } catch (e) {
      logPdfDeleteFailed(
        this.logger,
        {
          lessonId,
          documentId,
          storageKey: doc.storageKey,
          context: 'user_delete',
          bestEffort: true,
        },
        e,
      );
    }

    await this.prisma.lessonPdfDocument.delete({
      where: { id: documentId },
    });

    await this.recomputeAllProgressForLesson(lessonId);

    return { ok: true };
  }

  /** Learner marks a PDF as read; drives lesson completion with video/quiz rules. */
  async markLearnerPdfRead(userId: string, lessonId: string, documentId: string) {
    const doc = await this.prisma.lessonPdfDocument.findFirst({
      where: { id: documentId, lessonId },
      select: { id: true },
    });
    if (!doc) {
      throw new NotFoundException('PDF document not found for this lesson');
    }

    const existing = await this.prisma.lessonPdfRead.findUnique({
      where: {
        userId_documentId: { userId, documentId: doc.id },
      },
    });
    if (!existing) {
      await this.prisma.lessonPdfRead.create({
        data: { userId, documentId: doc.id },
      });
    }

    await this.progressService.refreshLessonCompletion(userId, lessonId);
    return { ok: true as const };
  }

  private readonly adminListSelect = {
    id: true,
    title: true,
    sortOrder: true,
    sizeBytes: true,
    createdAt: true,
    updatedAt: true,
  } as const;
}
