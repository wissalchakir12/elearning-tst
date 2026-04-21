type ResolvedUpload = {
  filename: string;
  mimetype: string;
  createReadStream: () => NodeJS.ReadableStream;
};

/**
 * Consumes a GraphQL multipart Upload and builds an in-memory Multer-like file
 * for existing validators ({@link validateCourseImageBuffer}, etc.).
 */
export async function uploadToMulterFile(
  upload: Promise<ResolvedUpload> | ResolvedUpload,
): Promise<Express.Multer.File> {
  const { createReadStream, filename, mimetype } = await upload;
  const stream = createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const buffer = Buffer.concat(chunks);
  const name = filename || 'upload';
  const mime = mimetype || 'application/octet-stream';
  return {
    fieldname: 'file',
    originalname: name,
    encoding: '7bit',
    mimetype: mime,
    size: buffer.length,
    buffer,
    destination: '',
    filename: '',
    path: '',
  } as Express.Multer.File;
}
