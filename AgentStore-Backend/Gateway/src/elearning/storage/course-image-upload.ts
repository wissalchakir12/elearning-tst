import { BadRequestException } from '@nestjs/common';
import multer, { memoryStorage } from 'multer';

/** Maximum size for a single course image upload (5 MB). */
export const COURSE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function normalizedMime(mimetype: string | undefined): string {
  return (mimetype ?? '').split(';')[0].trim().toLowerCase();
}

export function courseImageMulterOptions(): multer.Options {
  return {
    storage: memoryStorage(),
    limits: {
      fileSize: COURSE_IMAGE_MAX_BYTES,
      files: 1,
    },
    fileFilter: (req, file, cb) => {
      if (!file.originalname?.trim()) {
        return cb(new BadRequestException('A file name is required.'));
      }
      const mime = normalizedMime(file.mimetype);
      if (!ALLOWED_MIMES.has(mime)) {
        return cb(
          new BadRequestException(
            'Only image/jpeg, image/png, or image/webp files are allowed.',
          ),
        );
      }
      cb(null, true);
    },
  };
}

export function validateCourseImageBuffer(
  file: Express.Multer.File | undefined,
): { buffer: Buffer; mimeType: string; sizeBytes: number } {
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
  if (buf.length > COURSE_IMAGE_MAX_BYTES) {
    throw new BadRequestException(
      `File exceeds maximum size (${COURSE_IMAGE_MAX_BYTES} bytes).`,
    );
  }
  const mimeType = normalizedMime(file.mimetype);
  if (!ALLOWED_MIMES.has(mimeType)) {
    throw new BadRequestException('Invalid image Content-Type.');
  }
  return { buffer: buf, mimeType, sizeBytes: buf.length };
}

