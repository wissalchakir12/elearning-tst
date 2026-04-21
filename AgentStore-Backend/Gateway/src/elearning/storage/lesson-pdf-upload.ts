import { BadRequestException } from '@nestjs/common';
import multer, { memoryStorage } from 'multer';
import * as path from 'node:path';

/** Maximum size for a single lesson PDF upload (25 MB). */
export const LESSON_PDF_MAX_BYTES = 25 * 1024 * 1024;

const PDF_MAGIC = Buffer.from('%PDF-', 'ascii');

function normalizedMime(mimetype: string | undefined): string {
  return (mimetype ?? '').split(';')[0].trim().toLowerCase();
}

/**
 * Multer options: one field named `file`, in-memory, size cap, MIME + `.pdf` extension gate.
 * Call {@link validateLessonPdfBuffer} after upload for a strict `%PDF-` check.
 */
export function lessonPdfMulterOptions(): multer.Options {
  return {
    storage: memoryStorage(),
    limits: {
      fileSize: LESSON_PDF_MAX_BYTES,
      files: 1,
    },
    fileFilter: (req, file, cb) => {
      if (!file.originalname?.trim()) {
        return cb(new BadRequestException('A file name is required.'));
      }
      const ext = path.extname(file.originalname).toLowerCase();
      if (ext !== '.pdf') {
        return cb(
          new BadRequestException(
            'Only PDF files are allowed (.pdf extension required).',
          ),
        );
      }
      if (normalizedMime(file.mimetype) !== 'application/pdf') {
        return cb(
          new BadRequestException('Content-Type must be application/pdf.'),
        );
      }
      cb(null, true);
    },
  };
}

/**
 * Validates size, non-empty buffer, and PDF header (`%PDF-`).
 * Use after Multer has populated `file.buffer` (memory storage).
 */
export function validateLessonPdfBuffer(file: Express.Multer.File | undefined): Buffer {
  if (!file) {
    throw new BadRequestException('No file received (field name: file).');
  }
  const buf = file.buffer;
  if (!buf || !Buffer.isBuffer(buf)) {
    throw new BadRequestException('Invalid upload (expected in-memory file buffer).');
  }
  if (buf.length === 0) {
    throw new BadRequestException('Empty file.');
  }
  if (buf.length > LESSON_PDF_MAX_BYTES) {
    throw new BadRequestException(
      `File exceeds maximum size (${LESSON_PDF_MAX_BYTES} bytes).`,
    );
  }
  if (
    buf.length < PDF_MAGIC.length ||
    !buf.subarray(0, PDF_MAGIC.length).equals(PDF_MAGIC)
  ) {
    throw new BadRequestException(
      'File is not a valid PDF (expected %PDF- at start of file).',
    );
  }
  return buf;
}
