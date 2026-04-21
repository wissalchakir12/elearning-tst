import { BadRequestException, PayloadTooLargeException } from '@nestjs/common';
import multer from 'multer';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function userAvatarMulterOptions() {
  return {
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_BYTES, files: 1 },
    fileFilter: (
      _req: unknown,
      file: { mimetype?: string },
      cb: (error: Error | null, accept: boolean) => void,
    ) => {
      const mt = (file?.mimetype ?? '').toLowerCase();
      if (!ALLOWED.has(mt)) {
        cb(new BadRequestException('Unsupported file type'), false);
        return;
      }
      cb(null, true);
    },
  };
}

export function validateUserAvatarBuffer(file: any): {
  buffer: Buffer;
  mimeType: string;
  sizeBytes: number;
} {
  if (!file) throw new BadRequestException('file is required');
  const buffer: Buffer | undefined = file.buffer;
  const mimeType: string = file.mimetype;
  const sizeBytes: number = file.size;
  if (!Buffer.isBuffer(buffer)) throw new BadRequestException('Invalid file buffer');
  if (!ALLOWED.has(String(mimeType).toLowerCase())) {
    throw new BadRequestException('Unsupported file type');
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    throw new BadRequestException('Invalid file size');
  }
  if (sizeBytes > MAX_BYTES) throw new PayloadTooLargeException('File too large');
  return { buffer, mimeType, sizeBytes };
}

