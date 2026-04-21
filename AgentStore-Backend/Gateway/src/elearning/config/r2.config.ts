import { registerAs } from '@nestjs/config';

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const n = raw === undefined || raw === '' ? NaN : Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return n;
}

/**
 * Cloudflare R2 (S3-compatible). URLs are presigned at read time; no public base URL is required.
 */
export default registerAs('r2', () => ({
  accountId: process.env.R2_ACCOUNT_ID ?? '',
  accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? '',
  bucketName: process.env.R2_BUCKET_NAME ?? '',
  endpoint: process.env.R2_ENDPOINT ?? '',
  region: process.env.R2_REGION?.trim() || 'auto',
  presignedUrlTtlSeconds: parsePositiveInt(
    process.env.R2_PRESIGNED_URL_TTL_SECONDS,
    600,
  ),
}));
