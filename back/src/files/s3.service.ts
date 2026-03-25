import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Express } from 'express';

import { S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';

@Injectable()
export class S3Service {
  private readonly logger = new Logger(S3Service.name);
  private readonly s3: S3Client;
  private readonly bucket: string;
  private readonly region: string;

  constructor(private readonly configService: ConfigService) {
    this.region = this.configService.get<string>('DO_SPACES_REGION') ?? 'fra1';
    const endpoint =
      this.configService.get<string>('DO_SPACES_ENDPOINT') ??
      `https://${this.region}.digitaloceanspaces.com`;

    this.s3 = new S3Client({
      endpoint,
      region: this.region,
      credentials: {
        accessKeyId: this.configService.get<string>('DO_SPACES_KEY') ?? '',
        secretAccessKey: this.configService.get<string>('DO_SPACES_SECRET') ?? '',
      },
      forcePathStyle: false,
    });

    this.bucket = this.configService.get<string>('DO_SPACES_BUCKET') ?? 'xhaos-backups';
  }

  private buildPublicUrl(key: string): string {
    return `https://${this.bucket}.${this.region}.digitaloceanspaces.com/${key}`;
  }

  private async uploadToS3(
    key: string,
    body: Buffer,
    contentType: string,
    cacheControl?: string,
  ): Promise<string> {
    const upload = new Upload({
      client: this.s3,
      params: {
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ACL: 'public-read',
        ContentType: contentType,
        ...(cacheControl && { CacheControl: cacheControl }),
      },
    });

    await upload.done();
    return this.buildPublicUrl(key);
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    const cleanName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = `products/${Date.now()}_${cleanName}`;
    try {
      return await this.uploadToS3(key, file.buffer, file.mimetype);
    } catch (error) {
      this.logger.error('S3 Upload Error', error);
      throw error;
    }
  }

  async uploadFromBuffer(buffer: Buffer, originalName: string, mimeType: string): Promise<string> {
    const cleanName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = `products/${Date.now()}_${cleanName}`;
    try {
      return await this.uploadToS3(key, buffer, mimeType);
    } catch (error) {
      this.logger.error('S3 Upload Error', error);
      throw error;
    }
  }

  async uploadFromUrl(url: string): Promise<string | null> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        this.logger.warn(`Failed to fetch image from ${url}: HTTP ${response.status}`);
        return null;
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      const contentType = response.headers.get('content-type') ?? 'image/jpeg';

      const urlObj = new URL(url);
      const rawName =
        urlObj.pathname.substring(urlObj.pathname.lastIndexOf('/') + 1) || 'image.jpg';
      const cleanName = rawName.replace(/[^a-zA-Z0-9.-]/g, '_');

      return await this.uploadFromBuffer(buffer, cleanName, contentType);
    } catch (error) {
      this.logger.error(`S3 uploadFromUrl Error for ${url}`, error);
      return null;
    }
  }

  getKeyFromOurUrl(url: string): string | null {
    try {
      const u = new URL(url);
      const host = u.hostname;
      const path = u.pathname?.replace(/^\//, '') || '';
      if (!path) return null;

      const ourHost = `${this.bucket}.${this.region}.digitaloceanspaces.com`;
      if (host === ourHost) return path;
      if (host === `${this.region}.digitaloceanspaces.com` && path.startsWith(`${this.bucket}/`)) {
        return path.slice(this.bucket.length + 1);
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Upload buffer to S3 with specific key (overwrites if exists).
   * Uses no-cache for replacements so CDN/browsers fetch fresh content.
   */
  async uploadBufferToKey(buffer: Buffer, key: string, contentType: string): Promise<string> {
    await this.uploadToS3(key, buffer, contentType, 'no-cache, no-store, must-revalidate');
    return this.buildPublicUrl(key);
  }

  /**
   * Download from sourceUrl and upload to S3 with specific key (replace in place).
   */
  async replaceFromUrl(sourceUrl: string, targetKey: string): Promise<string | null> {
    try {
      const response = await fetch(sourceUrl);
      if (!response.ok) {
        this.logger.warn(`Failed to fetch from ${sourceUrl}: HTTP ${response.status}`);
        return null;
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      const contentType = response.headers.get('content-type') ?? 'image/jpeg';
      return await this.uploadBufferToKey(buffer, targetKey, contentType);
    } catch (error) {
      this.logger.error(`S3 replaceFromUrl Error for ${sourceUrl}`, error);
      return null;
    }
  }
}
