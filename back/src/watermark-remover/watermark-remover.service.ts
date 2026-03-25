import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { S3Service } from '../files/s3.service';

const WAVESPEED_API = 'https://api.wavespeed.ai/api/v3/wavespeed-ai/image-watermark-remover';

interface WavespeedResponse {
  code?: number;
  message?: string;
  data?: {
    status?: string;
    outputs?: string[];
    id?: string;
    error?: string;
  };
}

@Injectable()
export class WatermarkRemoverService {
  private readonly logger = new Logger(WatermarkRemoverService.name);
  private readonly apiKey: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly s3Service: S3Service,
  ) {
    this.apiKey = this.configService.get<string>('WAVESPEED_API_KEY') ?? '';
  }

  async removeWatermark(imageUrl: string): Promise<string | null> {
    if (!this.apiKey) {
      this.logger.error('WAVESPEED_API_KEY is not configured');
      throw new Error('WAVESPEED_API_KEY is not configured');
    }

    this.logger.log(`Removing watermark from: ${imageUrl}`);

    const res = await fetch(WAVESPEED_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        image: imageUrl,
        enable_sync_mode: true,
        output_format: 'jpeg',
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      this.logger.error(`Wavespeed API error ${res.status}: ${errText}`);
      throw new Error(`Wavespeed API: ${res.status} ${errText}`);
    }

    const json = (await res.json()) as WavespeedResponse & { status?: string; outputs?: string[] };
    const data = json.data ?? json;
    const status = data?.status ?? json.status;
    const outputs = (data?.outputs ?? json.outputs ?? []) as string[];

    if (status !== 'completed' || !outputs?.length) {
      const errMsg = (data as { error?: string })?.error ?? json.message;
      this.logger.warn(
        `Wavespeed returned status=${status}, outputs=${outputs?.length ?? 0}${errMsg ? `, error: ${errMsg}` : ''}. Keys: ${Object.keys(json).join(',')}`,
      );
      return null;
    }

    const resultUrl = outputs[0];
    if (!resultUrl) return null;

    const existingKey = this.s3Service.getKeyFromOurUrl(imageUrl);
    if (existingKey) {
      this.logger.log(`Replacing in place key=${existingKey}`);
      const replaced = await this.s3Service.replaceFromUrl(resultUrl, existingKey);
      if (replaced) {
        this.logger.log(`Replaced in place: ${existingKey}`);
        return imageUrl;
      }
      this.logger.warn(`Replace failed for key=${existingKey}, falling back to new upload`);
    } else {
      this.logger.log(`URL not our S3, uploading as new: ${imageUrl}`);
    }

    const uploaded = await this.s3Service.uploadFromUrl(resultUrl);
    if (!uploaded) {
      this.logger.warn('Failed to upload result to S3');
      return resultUrl;
    }

    return uploaded;
  }
}
