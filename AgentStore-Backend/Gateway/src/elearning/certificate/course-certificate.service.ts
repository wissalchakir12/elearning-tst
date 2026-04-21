import {
  ConflictException,
  GoneException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { randomBytes, randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { R2StorageService } from '../storage/r2-storage.service';

const PDF_MIME = 'application/pdf';

/** Human-friendly display from email when no separate full name exists. */
export function learnerDisplayFromEmail(email: string): string {
  const local = email.split('@')[0]?.trim() ?? email;
  const spaced = local.replace(/[._-]+/g, ' ').trim();
  if (!spaced) return email;
  return spaced.replace(/\b\w/g, (c) => c.toUpperCase());
}

function slugForFilename(title: string): string {
  const s = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return s || 'course';
}

@Injectable()
export class CourseCertificateService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2: R2StorageService,
    private readonly config: ConfigService,
  ) {}

  private verificationBaseUrl(): string {
    const raw =
      this.config.get<string>('PUBLIC_APP_URL', { infer: true }) ??
      process.env.PUBLIC_APP_URL?.trim() ??
      process.env.FRONTEND_ORIGIN?.trim() ??
      'http://localhost:3001';
    return raw.replace(/\/+$/, '');
  }

  private async buildCertificatePdf(params: {
    bootcampName: string;
    courseTitle: string;
    moduleTitles: string[];
    learnerDisplayName: string;
    issuedAt: Date;
    verificationCode: string;
    verificationPageUrl: string;
  }): Promise<Uint8Array> {
    const doc = await PDFDocument.create();

    const W = 842;
    const H = 595;
    const page = doc.addPage([W, H]);

    const serif = await doc.embedFont(StandardFonts.TimesRoman);
    const serifBold = await doc.embedFont(StandardFonts.TimesRomanBold);
    const serifItalic = await doc.embedFont(StandardFonts.TimesRomanItalic);
    const serifBoldItalic = await doc.embedFont(StandardFonts.TimesRomanBoldItalic);

    const gold = rgb(0.78, 0.61, 0.23);
    const goldDark = rgb(0.60, 0.47, 0.15);
    const goldLight = rgb(0.95, 0.88, 0.65);
    const cream = rgb(0.98, 0.97, 0.94);
    const darkText = rgb(0.15, 0.15, 0.15);
    const grayText = rgb(0.40, 0.40, 0.40);

    const cx = W / 2;

    const drawCentered = (
      text: string,
      y: number,
      size: number,
      f: typeof serif,
      color: typeof gold,
    ) => {
      const tw = f.widthOfTextAtSize(text, size);
      page.drawText(text, { x: cx - tw / 2, y, size, font: f, color });
    };

    // ── Full-page cream background ──
    page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: cream });

    // ── Outer gold border (double-line effect) ──
    const bm = 22;
    page.drawRectangle({
      x: bm, y: bm, width: W - bm * 2, height: H - bm * 2,
      borderColor: gold, borderWidth: 2.5, color: undefined as any,
    });
    page.drawRectangle({
      x: bm + 8, y: bm + 8, width: W - (bm + 8) * 2, height: H - (bm + 8) * 2,
      borderColor: gold, borderWidth: 0.8, color: undefined as any,
    });

    // ── Ornamental corner brackets ──
    const cornerLen = 40;
    const ci = bm + 16;
    const co = bm + 16;
    const drawCorner = (ox: number, oy: number, dx: number, dy: number) => {
      page.drawLine({ start: { x: ox, y: oy }, end: { x: ox + dx * cornerLen, y: oy }, thickness: 1.5, color: gold });
      page.drawLine({ start: { x: ox, y: oy }, end: { x: ox, y: oy + dy * cornerLen }, thickness: 1.5, color: gold });
      const s = 6;
      page.drawLine({ start: { x: ox + dx * s, y: oy + dy * s }, end: { x: ox + dx * (cornerLen - 4), y: oy + dy * s }, thickness: 0.6, color: goldLight });
      page.drawLine({ start: { x: ox + dx * s, y: oy + dy * s }, end: { x: ox + dx * s, y: oy + dy * (cornerLen - 4) }, thickness: 0.6, color: goldLight });
    };
    drawCorner(ci, co, 1, 1);
    drawCorner(W - ci, co, -1, 1);
    drawCorner(ci, H - co, 1, -1);
    drawCorner(W - ci, H - co, -1, -1);

    // ── "Certificate" large gold title ──
    let y = H - 95;
    drawCentered('Certificate', y, 52, serifBoldItalic, gold);
    y -= 32;

    // ── Subtitle ──
    const subtitle = `OF COMPLETING  ${params.courseTitle.toUpperCase()}`;
    const subLines = this.wrapText(subtitle, 62);
    for (const line of subLines) {
      drawCentered(line, y, 13, serifBold, goldDark);
      y -= 18;
    }
    y -= 8;

    // ── Small decorative separator ──
    const sepW = 36;
    page.drawLine({
      start: { x: cx - sepW, y }, end: { x: cx - 4, y },
      thickness: 0.8, color: gold,
    });
    page.drawEllipse({ x: cx, y, xScale: 2.5, yScale: 2.5, color: gold });
    page.drawLine({
      start: { x: cx + 4, y }, end: { x: cx + sepW, y },
      thickness: 0.8, color: gold,
    });
    y -= 38;

    // ── Learner name (large italic script-style) ──
    drawCentered(params.learnerDisplayName, y, 38, serifBoldItalic, darkText);
    y -= 36;

    // ── Second decorative separator under name ──
    page.drawLine({ start: { x: cx - sepW, y }, end: { x: cx - 4, y }, thickness: 0.6, color: goldLight });
    page.drawEllipse({ x: cx, y, xScale: 2, yScale: 2, color: goldLight });
    page.drawLine({ start: { x: cx + 4, y }, end: { x: cx + sepW, y }, thickness: 0.6, color: goldLight });
    y -= 24;

    // ── Description — split into distinct blocks with spacing ──
    const moduleCount = params.moduleTitles.length;

    const para1 =
      `In recognition of outstanding dedication and academic commitment,` +
      ` this certificate is proudly awarded upon the successful completion of`;
    const para1Lines = this.wrapText(para1, 78);
    for (const l of para1Lines) {
      drawCentered(l, y, 11, serif, grayText);
      y -= 15;
    }
    y -= 6;

    // Course title (emphasized, centered, bold)
    const ctLines = this.wrapText(`"${params.courseTitle}"`, 60);
    for (const l of ctLines) {
      drawCentered(l, y, 13, serifBold, darkText);
      y -= 17;
    }
    y -= 6;

    // Modules detail
    if (moduleCount > 0) {
      const modLine =
        `Encompassing ${moduleCount} comprehensive module${moduleCount > 1 ? 's' : ''}: ` +
        params.moduleTitles.slice(0, 4).join(', ') +
        (moduleCount > 4 ? `, and ${moduleCount - 4} more.` : '.');
      const modLines = this.wrapText(modLine, 78);
      for (const l of modLines) {
        drawCentered(l, y, 10.5, serifItalic, grayText);
        y -= 14;
      }
      y -= 6;
    }

    const para2 =
      `This achievement demonstrates proficiency in the core competencies, practical skills,` +
      ` and theoretical knowledge required by this programme, reflecting the holder's` +
      ` perseverance and readiness to excel in professional practice.`;
    const para2Lines = this.wrapText(para2, 78);
    for (const l of para2Lines) {
      drawCentered(l, y, 10.5, serif, grayText);
      y -= 14;
    }

    // ── Date and Signature lines ──
    const lineY = 110;
    const lineW = 140;
    const leftLineX = cx - 220;
    const rightLineX = cx + 80;

    page.drawLine({ start: { x: leftLineX, y: lineY }, end: { x: leftLineX + lineW, y: lineY }, thickness: 0.8, color: gold });
    page.drawLine({ start: { x: rightLineX, y: lineY }, end: { x: rightLineX + lineW, y: lineY }, thickness: 0.8, color: gold });

    const issued = params.issuedAt.toISOString().slice(0, 10);
    const dateLabelW = serif.widthOfTextAtSize('Date', 10);
    page.drawText('Date', { x: leftLineX + lineW / 2 - dateLabelW / 2, y: lineY - 14, size: 10, font: serif, color: grayText });

    const dateValW = serif.widthOfTextAtSize(issued, 10);
    page.drawText(issued, { x: leftLineX + lineW / 2 - dateValW / 2, y: lineY + 8, size: 10, font: serif, color: darkText });

    const sigLabel = 'Signature';
    const sigLabelW = serif.widthOfTextAtSize(sigLabel, 10);
    page.drawText(sigLabel, { x: rightLineX + lineW / 2 - sigLabelW / 2, y: lineY - 14, size: 10, font: serif, color: grayText });

    const orgW = serifItalic.widthOfTextAtSize(params.bootcampName, 10);
    page.drawText(params.bootcampName, { x: rightLineX + lineW / 2 - orgW / 2, y: lineY + 8, size: 10, font: serifItalic, color: darkText });

    // ── Gold badge / seal with ribbon at bottom center ──
    const badgeCY = 68;
    const outerR = 30;
    const innerR = 22;
    const ribbonW = 14;
    const ribbonH = 22;

    // Ribbon tails
    const rLeftX = cx - ribbonW;
    const rRightX = cx + ribbonW;
    const rTopY = badgeCY - outerR + 6;

    page.drawRectangle({ x: rLeftX - 4, y: rTopY - ribbonH, width: ribbonW, height: ribbonH, color: gold });
    page.drawRectangle({ x: rRightX - ribbonW + 4, y: rTopY - ribbonH, width: ribbonW, height: ribbonH, color: gold });
    // Ribbon "V" notch effect via small triangles
    page.drawRectangle({ x: rLeftX - 4, y: rTopY - ribbonH, width: ribbonW, height: 4, color: cream });
    page.drawRectangle({ x: rRightX - ribbonW + 4, y: rTopY - ribbonH, width: ribbonW, height: 4, color: cream });

    // Outer circle
    page.drawEllipse({ x: cx, y: badgeCY, xScale: outerR, yScale: outerR, color: gold });
    // Inner circle
    page.drawEllipse({
      x: cx, y: badgeCY, xScale: innerR, yScale: innerR,
      color: rgb(0.99, 0.96, 0.86), borderColor: goldDark, borderWidth: 1.5,
    });

    // Star inside badge (simple 5-point using lines)
    const starR = 10;
    const starPoints: { x: number; y: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI / 2) + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? starR : starR * 0.45;
      starPoints.push({ x: cx + r * Math.cos(angle), y: badgeCY + r * Math.sin(angle) });
    }
    for (let i = 0; i < starPoints.length; i++) {
      const next = starPoints[(i + 1) % starPoints.length];
      page.drawLine({ start: starPoints[i], end: next, thickness: 1.2, color: gold });
    }

    return doc.save();
  }

  private wrapText(text: string, maxChars: number): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length === 0) return [''];
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (next.length <= maxChars) {
        cur = next;
      } else {
        if (cur) lines.push(cur);
        cur = w.length > maxChars ? w.slice(0, maxChars) : w;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  private newVerificationCode(): string {
    return randomBytes(24).toString('base64url');
  }

  /**
   * Create DB row + upload PDF. Retries if verificationCode collides (extremely rare).
   */
  private async createCertificateRecord(params: {
    userId: string;
    courseId: string;
    courseTitle: string;
    moduleTitles: string[];
    learnerEmail: string;
  }): Promise<{
    id: string;
    verificationCode: string;
    storageKey: string;
    issuedAt: Date;
  }> {
    const learnerDisplayName = learnerDisplayFromEmail(params.learnerEmail);
    const certificateId = randomUUID();
    const storageKey = R2StorageService.courseCertificatePdfKey(certificateId);

    for (let attempt = 0; attempt < 5; attempt++) {
      const verificationCode = this.newVerificationCode();
      const verificationPageUrl = `${this.verificationBaseUrl()}/certificates/verify/${verificationCode}`;
      const issuedAt = new Date();

      const pdfBytes = await this.buildCertificatePdf({
        bootcampName: 'Talent Performer',
        courseTitle: params.courseTitle,
        moduleTitles: params.moduleTitles,
        learnerDisplayName,
        issuedAt,
        verificationCode,
        verificationPageUrl,
      });

      const buf = Buffer.from(pdfBytes);

      try {
        await this.r2.putObject(storageKey, buf, PDF_MIME, buf.length);
        await this.r2.headObject(storageKey);
      } catch (e) {
        throw e;
      }

      try {
        const row = await this.prisma.courseCertificate.create({
          data: {
            id: certificateId,
            userId: params.userId,
            courseId: params.courseId,
            verificationCode,
            storageKey,
            pdfMimeType: PDF_MIME,
            pdfSizeBytes: buf.length,
          },
          select: {
            id: true,
            verificationCode: true,
            storageKey: true,
            issuedAt: true,
          },
        });
        return row;
      } catch (e: unknown) {
        const err = e as { code?: string; meta?: { target?: string[] } };
        try {
          await this.r2.deleteObject(storageKey);
        } catch {
          /* best effort */
        }
        // Retry only on rare verificationCode collision; propagate userId+courseId races.
        if (err?.code === 'P2002') {
          const target = err.meta?.target ?? [];
          if (target.length === 1 && target[0] === 'verificationCode') {
            continue;
          }
        }
        throw e;
      }
    }

    throw new ConflictException('Could not allocate certificate (retry later).');
  }

  /**
   * Ensures a certificate row + PDF exist for a completed course (idempotent).
   */
  private async ensureCertificateForCompletedUser(
    userId: string,
    courseId: string,
  ) {
    const completion = await this.prisma.courseCompletion.findUnique({
      where: { userId_courseId: { userId, courseId } },
      select: { id: true },
    });
    if (!completion) {
      throw new ConflictException('Course is not completed yet.');
    }

    const course = await this.prisma.course.findUnique({
      where: { id: courseId as any },
      select: { id: true, title: true },
    });
    if (!course) throw new NotFoundException('Course not found');

    const modules = await this.prisma.module.findMany({
      where: { courseId },
      orderBy: { order: 'asc' },
      select: { title: true },
    });
    const moduleTitles = modules.map((m) => m.title).filter((t) => t.trim() !== '');

    const user = await this.prisma.user.findUnique({
      where: { id: userId as any },
      select: { email: true },
    });
    if (!user) throw new NotFoundException('User not found');

    let cert = await this.prisma.courseCertificate.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (!cert) {
      try {
        const created = await this.createCertificateRecord({
          userId,
          courseId,
          courseTitle: course.title,
          moduleTitles,
          learnerEmail: user.email,
        });
        cert = await this.prisma.courseCertificate.findUniqueOrThrow({
          where: { id: created.id },
        });
      } catch (e: unknown) {
        const err = e as { code?: string };
        if (err?.code === 'P2002') {
          cert = await this.prisma.courseCertificate.findUnique({
            where: { userId_courseId: { userId, courseId } },
          });
        }
        if (!cert) throw e;
      }
    }

    if (cert.revokedAt) {
      throw new GoneException(
        cert.revokeReason ?? 'This certificate has been revoked.',
      );
    }

    return { cert, course };
  }

  async getCertificateLinkForUser(
    userId: string,
    courseId: string,
  ): Promise<{ courseId: string; verificationUrl: string; issuedAt: string }> {
    const { cert, course } = await this.ensureCertificateForCompletedUser(
      userId,
      courseId,
    );
    const verificationUrl = `${this.verificationBaseUrl()}/certificates/verify/${cert.verificationCode}`;
    return {
      courseId: course.id,
      verificationUrl,
      issuedAt: cert.issuedAt.toISOString(),
    };
  }

  async getPresignedCertificateForUser(
    userId: string,
    courseId: string,
  ): Promise<{
    url: string;
    verificationUrl: string;
    issuedAt: string;
  }> {
    const { cert, course } = await this.ensureCertificateForCompletedUser(
      userId,
      courseId,
    );

    const ttl = this.r2.defaultPresignedUrlTtlSeconds();
    const fname = `certificat-${slugForFilename(course.title)}.pdf`;
    const url = await this.r2.getPresignedGetUrl(cert.storageKey, ttl, {
      responseContentDisposition: `attachment; filename="${fname}"`,
    });

    const verificationUrl = `${this.verificationBaseUrl()}/certificates/verify/${cert.verificationCode}`;

    return {
      url,
      verificationUrl,
      issuedAt: cert.issuedAt.toISOString(),
    };
  }

  async verifyByCode(verificationCode: string): Promise<
    | { valid: true; courseTitle: string; learnerFullName: string; issuedAt: string }
    | { valid: false; reason: string }
  > {
    const cert = await this.prisma.courseCertificate.findUnique({
      where: { verificationCode },
      select: {
        revokedAt: true,
        revokeReason: true,
        issuedAt: true,
        user: { select: { email: true } },
        course: { select: { title: true } },
      },
    });

    if (!cert) {
      return { valid: false, reason: 'Certificate not found.' };
    }

    if (cert.revokedAt) {
      return {
        valid: false,
        reason: cert.revokeReason ?? 'This certificate has been revoked.',
      };
    }

    return {
      valid: true,
      courseTitle: cert.course.title,
      learnerFullName: learnerDisplayFromEmail(cert.user.email),
      issuedAt: cert.issuedAt.toISOString(),
    };
  }

  async revokeCertificate(
    certificateId: string,
    reason: string | undefined,
  ): Promise<void> {
    const cert = await this.prisma.courseCertificate.findUnique({
      where: { id: certificateId as any },
      select: { id: true, revokedAt: true },
    });
    if (!cert) throw new NotFoundException('Certificate not found');
    if (cert.revokedAt) return;

    await this.prisma.courseCertificate.update({
      where: { id: certificateId as any },
      data: {
        revokedAt: new Date(),
        revokeReason: reason?.trim() || 'Revoked.',
      },
    });
  }
}
