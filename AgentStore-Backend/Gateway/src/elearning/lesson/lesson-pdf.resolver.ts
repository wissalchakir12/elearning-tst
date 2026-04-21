import { BadRequestException, UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Role } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import { GraphQLUploadScalar } from '../graphql/upload.scalar';
import { uploadToMulterFile } from '../graphql/upload.util';
import { LessonPdfService } from './lesson-pdf.service';

@Resolver()
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class LessonPdfResolver {
  constructor(private readonly lessonPdfService: LessonPdfService) {}

  @Query(() => GraphQLJSON)
  lessonPdfsForAdmin(@Args('lessonId') lessonId: string) {
    return this.lessonPdfService.listDocumentsForAdmin(lessonId);
  }

  @Mutation(() => GraphQLJSON)
  async createLessonPdf(
    @Args('lessonId') lessonId: string,
    @Args({ name: 'file', type: () => GraphQLUploadScalar }) file: Promise<unknown>,
    @Args('title', { nullable: true, type: () => String }) title?: string,
    @Args('sortOrder', { nullable: true, type: () => Int }) sortOrder?: number,
  ) {
    const multerFile = await uploadToMulterFile(file as any);
    return this.lessonPdfService.createDocument({
      lessonId,
      file: multerFile,
      title: title?.trim() || undefined,
      sortOrder,
    });
  }

  @Mutation(() => GraphQLJSON)
  async updateLessonPdf(
    @Args('lessonId') lessonId: string,
    @Args('documentId') documentId: string,
    @Args({ name: 'file', type: () => GraphQLUploadScalar, nullable: true })
    file?: Promise<unknown> | null,
    @Args('title', { nullable: true, type: () => String }) title?: string | null,
    @Args('sortOrder', { nullable: true, type: () => Int }) sortOrder?: number | null,
  ) {
    let multerFile: Express.Multer.File | undefined;
    if (file) {
      multerFile = await uploadToMulterFile(file as any);
    }

    const hasFile = !!multerFile;

    let titleProvided = false;
    let titleVal = '';
    if (title !== undefined && title !== null) {
      titleProvided = true;
      titleVal = String(title).trim();
    }

    let sortProvided = false;
    let sortVal: number | undefined;
    if (sortOrder !== undefined && sortOrder !== null) {
      sortProvided = true;
      const n = Number(sortOrder);
      if (!Number.isFinite(n) || !Number.isInteger(n)) {
        throw new BadRequestException('sortOrder must be an integer');
      }
      sortVal = n;
    }

    if (!hasFile && !titleProvided && !sortProvided) {
      throw new BadRequestException(
        'Provide a file (multipart) and/or title and/or sortOrder to update.',
      );
    }

    if (hasFile && multerFile) {
      await this.lessonPdfService.replaceDocumentFile({
        lessonId,
        documentId,
        file: multerFile,
      });
    }

    const meta: { title?: string; sortOrder?: number } = {};
    if (titleProvided) {
      if (!titleVal) {
        throw new BadRequestException('title cannot be empty');
      }
      meta.title = titleVal;
    }
    if (sortProvided && sortVal !== undefined) {
      meta.sortOrder = sortVal;
    }

    if (Object.keys(meta).length > 0) {
      await this.lessonPdfService.updateMetadata(lessonId, documentId, meta);
    }

    return this.lessonPdfService.getAdminListRow(lessonId, documentId);
  }

  @Mutation(() => GraphQLJSON)
  deleteLessonPdf(
    @Args('lessonId') lessonId: string,
    @Args('documentId') documentId: string,
  ) {
    return this.lessonPdfService.removeDocument(lessonId, documentId);
  }
}
