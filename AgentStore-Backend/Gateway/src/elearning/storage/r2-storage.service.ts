import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  PayloadTooLargeException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  HeadObjectCommandOutput,
  PutObjectCommandInput,
} from '@aws-sdk/client-s3';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export type R2PutBody = NonNullable<PutObjectCommandInput['Body']>;

/** Optional GetObject overrides included in the presigned request (e.g. Content-Disposition). */
export type R2PresignedGetOptions = {
  responseContentDisposition?: string;
};

@Injectable()
export class R2StorageService {
  private readonly logger = new Logger(R2StorageService.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly defaultPresignTtl: number;

  constructor(private readonly config: ConfigService) {
    const r2 = this.config.get<{
      accessKeyId: string;
      secretAccessKey: string;
      bucketName: string;
      endpoint: string;
      region: string;
      presignedUrlTtlSeconds: number;
    }>('r2', { infer: true });

    const endpoint = (r2?.endpoint ?? '').replace(/\/+$/, '');
    const bucketName = r2?.bucketName ?? '';
    const accessKeyId = r2?.accessKeyId ?? '';
    const secretAccessKey = r2?.secretAccessKey ?? '';
    const region = r2?.region || 'auto';

    this.bucket = bucketName;
    this.defaultPresignTtl = r2?.presignedUrlTtlSeconds ?? 600;
    this.client = new S3Client({
      region,
      endpoint: endpoint || undefined,
      credentials:
        accessKeyId && secretAccessKey
          ? { accessKeyId, secretAccessKey }
          : undefined,
      /// R2 public endpoint is a single host; virtual-hosted-style works with the account endpoint URL.
      forcePathStyle: false,
    });
  }

  /** Deterministic object key for a new document (use this id in DB and R2). */
  static lessonPdfKey(lessonId: string, documentId: string): string {
    return `lessons/${lessonId}/pdfs/${documentId}.pdf`;
  }

  /**
   * Temporary key for safe replace: upload here first, commit DB, then delete the old key.
   */
  static lessonPdfPendingKey(
    lessonId: string,
    documentId: string,
    pendingToken: string,
  ): string {
    return `lessons/${lessonId}/pdfs/${documentId}.pending-${pendingToken}.pdf`;
  }

  /** Deterministic object key for a course image. */
  static courseImageKey(courseId: string): string {
    return `courses/${courseId}/image`;
  }

  /** Temporary key for safe replace: upload here first, commit DB, then delete the old key. */
  static courseImagePendingKey(courseId: string, pendingToken: string): string {
    return `courses/${courseId}/image.pending-${pendingToken}`;
  }

  /** Private PDF certificate; one file per certificate row id. */
  static courseCertificatePdfKey(certificateId: string): string {
    return `certificates/${certificateId}.pdf`;
  }

  /** Deterministic object key for a user avatar. */
  static userAvatarKey(userId: string): string {
    return `users/${userId}/avatar`;
  }

  /** Temporary key for safe replace (upload pending first). */
  static userAvatarPendingKey(userId: string, pendingToken: string): string {
    return `users/${userId}/avatar.pending-${pendingToken}`;
  }

  defaultPresignedUrlTtlSeconds(): number {
    return this.defaultPresignTtl;
  }

  private assertConfigured(): void {
    const r2 = this.config.get<{
      accessKeyId?: string;
      secretAccessKey?: string;
      bucketName?: string;
      endpoint?: string;
    }>('r2');
    const missing: string[] = [];
    if (!r2?.endpoint?.trim()) missing.push('R2_ENDPOINT');
    if (!r2?.bucketName?.trim()) missing.push('R2_BUCKET_NAME');
    if (!r2?.accessKeyId?.trim()) missing.push('R2_ACCESS_KEY_ID');
    if (!r2?.secretAccessKey?.trim()) missing.push('R2_SECRET_ACCESS_KEY');
    if (missing.length > 0) {
      this.logger.error(`R2 storage is not configured (missing: ${missing.join(', ')})`);
      throw new ServiceUnavailableException(
        'File storage is not configured on this server.',
      );
    }
  }

  private mapS3Exception(
    operation: string,
    err: unknown,
    extra?: Record<string, string | undefined>,
  ): never {
    const errorName =
      err instanceof S3ServiceException
        ? err.name
        : err instanceof Error
          ? err.name
          : 'unknown';
    const errorMessage =
      err instanceof Error ? err.message : String(err);
    this.logger.warn(
      JSON.stringify({
        event: 'r2.operation.failed',
        operation,
        ...extra,
        errorName,
        errorMessage,
      }),
    );

    if (err instanceof S3ServiceException) {
      const code = err.name;
      if (
        code === 'SlowDown' ||
        code === 'ServiceUnavailable' ||
        code === 'RequestTimeout' ||
        code === 'RequestTimeTooSkewed'
      ) {
        throw new ServiceUnavailableException(
          'Storage is temporarily unavailable. Please try again in a moment.',
        );
      }
      if (
        code === 'EntityTooLarge' ||
        code === 'QuotaExceeded' ||
        code === 'MaxMessageLengthExceeded'
      ) {
        throw new PayloadTooLargeException(
          'The file exceeds storage limits or allowed size.',
        );
      }
      if (code === 'AccessDenied' || code === 'InvalidAccessKeyId') {
        throw new ServiceUnavailableException(
          'Storage credentials are invalid or access was denied.',
        );
      }
      throw new ServiceUnavailableException('Storage operation failed.');
    }

    if (err instanceof Error) {
      const { code } = err as NodeJS.ErrnoException;
      if (
        code === 'ENOTFOUND' ||
        code === 'ECONNRESET' ||
        code === 'ETIMEDOUT' ||
        code === 'ECONNREFUSED'
      ) {
        throw new ServiceUnavailableException(
          'Could not reach file storage. Please try again later.',
        );
      }
    }

    throw new InternalServerErrorException('Unexpected storage error.');
  }

  async putObject(
    key: string,
    body: R2PutBody,
    contentType: string,
    contentLength?: number,
  ): Promise<void> {
    this.assertConfigured();
    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
          ...(contentLength != null ? { ContentLength: contentLength } : {}),
        }),
      );
    } catch (e) {
      this.mapS3Exception('putObject', e, { storageKey: key });
    }
  }

  async deleteObject(key: string): Promise<void> {
    this.assertConfigured();
    try {
      await this.client.send(
        new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
      );
    } catch (e) {
      this.mapS3Exception('deleteObject', e, { storageKey: key });
    }
  }

  async getPresignedGetUrl(
    key: string,
    expiresInSeconds?: number,
    options?: R2PresignedGetOptions,
  ): Promise<string> {
    this.assertConfigured();
    const expiresIn = expiresInSeconds ?? this.defaultPresignTtl;
    if (!Number.isFinite(expiresIn) || expiresIn <= 0) {
      throw new InternalServerErrorException('Invalid presigned URL expiry.');
    }
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ...(options?.responseContentDisposition
          ? {
              ResponseContentDisposition: options.responseContentDisposition,
            }
          : {}),
      });
      return await getSignedUrl(this.client, command, { expiresIn });
    } catch (e) {
      this.mapS3Exception('getPresignedGetUrl', e);
    }
  }

  /** Verify an object exists after upload (size / type as returned by R2). */
  async headObject(key: string): Promise<HeadObjectCommandOutput> {
    this.assertConfigured();
    try {
      return await this.client.send(
        new HeadObjectCommand({ Bucket: this.bucket, Key: key }),
      );
    } catch (e) {
      if (
        e instanceof S3ServiceException &&
        (e.name === 'NotFound' ||
          e.name === 'NoSuchKey' ||
          e.$metadata?.httpStatusCode === 404)
      ) {
        throw new NotFoundException('File not found in storage.');
      }
      this.mapS3Exception('headObject', e, { storageKey: key });
    }
  }
}
