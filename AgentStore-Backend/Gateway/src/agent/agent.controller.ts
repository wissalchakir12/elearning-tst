import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { S3Service } from '../s3/s3.service';

@Controller('api/upload')
export class AgentController {
  constructor(private readonly s3Service: S3Service) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: require('multer').memoryStorage(),
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB limit
      },
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('agentType') agentType: string,
    @Body('fileType') fileType?: string,
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const folder = fileType === 'knowledge' ? 'Knowledge' : 'Documents';
    
    // Upload to S3
    const s3Key = await this.s3Service.uploadFile(file, agentType, fileType as 'knowledge' | 'document');
    const s3Url = await this.s3Service.getFileUrl(s3Key);

    return {
      filename: file.originalname,
      originalname: file.originalname,
      path: s3Key,
      s3Url,
      size: file.size,
      mimetype: file.mimetype,
      fileType: fileType || 'document',
      bucket: this.s3Service.getBucketName(),
      region: this.s3Service.getRegion(),
    };
  }
}
