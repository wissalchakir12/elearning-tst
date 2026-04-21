import { Logger } from '@nestjs/common';

function errShape(err: unknown): { errorName: string; errorMessage: string } {
  if (err instanceof Error) {
    return { errorName: err.name, errorMessage: err.message };
  }
  return { errorName: 'unknown', errorMessage: String(err) };
}

/** Logs one JSON line for log aggregators / alerts. */
function emit(logger: Logger, payload: Record<string, unknown>) {
  logger.warn(JSON.stringify(payload));
}

export function logPdfUploadFailed(
  logger: Logger,
  input: {
    lessonId: string;
    documentId?: string;
    storageKey?: string;
    phase:
      | 'put_object'
      | 'db_create'
      | 'replace_put_object'
      | 'rollback_pending_key';
  },
  err: unknown,
): void {
  emit(logger, {
    event: 'pdf.upload.failed',
    ...input,
    ...errShape(err),
  });
}

export function logPdfDeleteFailed(
  logger: Logger,
  input: {
    lessonId: string;
    documentId: string;
    storageKey: string;
    context:
      | 'user_delete'
      | 'create_rollback'
      | 'replace_rollback_pending'
      | 'replace_old_key_cleanup';
    bestEffort?: boolean;
  },
  err: unknown,
): void {
  emit(logger, {
    event: 'pdf.delete.failed',
    ...input,
    ...errShape(err),
  });
}

export function logPdfPresignFailed(
  logger: Logger,
  input: {
    lessonId: string;
    documentId: string;
    userId: string;
    role: string;
    download: boolean;
  },
  err: unknown,
): void {
  emit(logger, {
    event: 'pdf.presign.failed',
    ...input,
    ...errShape(err),
  });
}
