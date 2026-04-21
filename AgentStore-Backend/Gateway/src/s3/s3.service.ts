import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'stream';

@Injectable()
export class S3Service {
  private s3Client: S3Client;
  private bucketName: string;
  private region: string;

  constructor() {
    this.region = process.env.AWS_REGION || 'eu-north-1';
    this.bucketName = process.env.S3_BUCKET_NAME || 'talentperformers-agent-files';
    
    this.s3Client = new S3Client({
      region: this.region,
      credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY ? {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      } : undefined,
    });
  }

  async uploadFile(
    file: Express.Multer.File,
    agentType: string,
    fileType: 'knowledge' | 'document',
  ): Promise<string> {
    const folder = fileType === 'knowledge' ? 'Knowledge' : 'Documents';
    const filename = `${Date.now()}-${file.originalname}`;
    const key = `${agentType}-agent/${folder}/${filename}`;

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      Metadata: {
        originalName: file.originalname,
        agentType,
        fileType,
        uploadedAt: new Date().toISOString(),
      },
    });

    await this.s3Client.send(command);
    
    return key;
  }

  async getFileUrl(key: string): Promise<string> {
    return `s3://${this.bucketName}/${key}`;
  }

  async downloadFile(key: string): Promise<Buffer> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    const response = await this.s3Client.send(command);
    
    if (response.Body instanceof Readable) {
      const chunks: Buffer[] = [];
      for await (const chunk of response.Body) {
        chunks.push(chunk);
      }
      return Buffer.concat(chunks);
    }
    
    throw new Error('Failed to download file from S3');
  }

  getBucketName(): string {
    return this.bucketName;
  }

  getRegion(): string {
    return this.region;
  }
}
