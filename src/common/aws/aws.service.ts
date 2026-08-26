import{
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import 'multer'
import { ConfigService } from '@nestjs/config';

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { randomUUID } from 'crypto';
import { extname } from 'path';

@Injectable()
export class AwsService {
  private readonly s3Client: S3Client;

  constructor(
    private readonly configService: ConfigService,
  ) {
    this.s3Client = new S3Client({
      region: this.configService.getOrThrow<string>(
        'aws.region',
      ),

      credentials: {
        accessKeyId:
          this.configService.getOrThrow<string>(
            'aws.accessKeyId',
          ),

        secretAccessKey:
          this.configService.getOrThrow<string>(
            'aws.secretAccessKey',
          ),
      },
    });
  }

  // =====================================================
  // UPLOAD FILE
  // =====================================================

  async uploadFile(
    file: Express.Multer.File,
    folder: string,
  ) {
    if (!file) {
      throw new BadRequestException(
        'File is required',
      );
    }

    const bucketName =
      this.configService.getOrThrow<string>(
        'aws.bucketName',
      );

    // Maximum file size = 5 MB
    const maxFileSize = 5 * 1024 * 1024;

    if (file.size > maxFileSize) {
      throw new BadRequestException(
        'File size must not exceed 5 MB',
      );
    }

    // Allowed image types
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Only JPEG, PNG and WEBP images are allowed',
      );
    }

    // Get extension safely
    const extension = extname(
      file.originalname,
    ).toLowerCase();

    // Generate unique file name
    const fileName = `${randomUUID()}${extension}`;

    // Remove dangerous characters from folder
    const safeFolder = folder
      .replace(/\\/g, '/')
      .replace(/^\/+|\/+$/g, '')
      .replace(/\.\./g, '');

    const key = `${safeFolder}/${fileName}`;

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,

        Key: key,

        Body: file.buffer,

        ContentType: file.mimetype,
      }),
    );

    return {
      key,
      bucket: bucketName,
      mimeType: file.mimetype,
      size: file.size,
    };
  }

  // =====================================================
  // DELETE FILE
  // =====================================================

  async deleteFile(key: string) {
    const bucketName =
      this.configService.getOrThrow<string>(
        'aws.bucketName',
      );

    if (!key) {
      throw new BadRequestException(
        'File key is required',
      );
    }

    await this.s3Client.send(
      new DeleteObjectCommand({
        Bucket: bucketName,

        Key: key,
      }),
    );

    return {
      message: 'File deleted successfully',
    };
  }

  // =====================================================
  // GET SIGNED URL
  // =====================================================

  async getSignedUrl(
    key: string,
    expiresIn = 3600,
  ) {
    const bucketName =
      this.configService.getOrThrow<string>(
        'aws.bucketName',
      );

    if (!key) {
      throw new BadRequestException(
        'File key is required',
      );
    }

    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: key,
    });

    const url = await getSignedUrl(
      this.s3Client,
      command,
      {
        expiresIn,
      },
    );

    return url;
  }

  // =====================================================
  // DELETE FILE IF EXISTS
  // =====================================================

  async deleteFileIfExists(
    key?: string,
  ) {
    if (!key) {
      return;
    }

    await this.deleteFile(key);
  }
}
 