import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { firstValueFrom } from 'rxjs';

import { S3Service } from '../files/s3.service';
import { PrismaService } from '../prisma/prisma.service';

interface ZoomosProduct {
  externalId: string | number;
  itemId?: string | number;
  model?: string;
  producer?: string;
  sku?: string;
  price: string | number;
  quantity?: string | number;
  statusText?: string;
  categoryPath?: string;
  category?: string;
  description?: string;
}

const ZOOMOS_BASE_URL = 'https://api.zoomos.by/b2b/supplier';
const SUPPLIER_NAME = 'Триовист ООО';
const FETCH_LIMIT = 100;
const FETCH_TIMEOUT_MS = 60_000;
const RETRY_COUNT = 3;
const RETRY_DELAY_MS = 5_000;
const PROCESS_CONCURRENCY = 5;

@Injectable()
export class ZoomosService {
  private readonly logger = new Logger(ZoomosService.name);
  private readonly apiKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly s3Service: S3Service,
  ) {
    this.apiKey = this.configService.get<string>('ZOOMOS_API_KEY') ?? '';
  }

  async syncPricelist() {
    let offset = 0;
    let hasMore = true;

    while (hasMore) {
      try {
        this.logger.log(`Fetching pricelist offset=${offset} limit=${FETCH_LIMIT}...`);
        const products = await this.fetchPricelistChunk(offset, FETCH_LIMIT);

        if (!products.length) {
          hasMore = false;
          break;
        }

        await this.processProducts(products);

        hasMore = products.length === FETCH_LIMIT;
        if (hasMore) offset += FETCH_LIMIT;
      } catch (error) {
        this.logger.error(
          `Error syncing pricelist at offset ${offset}: ${(error as Error).message}`,
        );
        hasMore = false;
      }
    }

    this.logger.log('Zoomos sync completed.');
  }

  private async fetchPricelistChunk(offset: number, limit: number): Promise<ZoomosProduct[]> {
    const url = `${ZOOMOS_BASE_URL}/${encodeURIComponent(SUPPLIER_NAME)}/pricelist`;
    let retries = RETRY_COUNT;

    while (retries > 0) {
      try {
        const response = await firstValueFrom(
          this.httpService.get<string | ZoomosProduct[]>(url, {
            params: { key: this.apiKey, offset, limit },
            responseType: 'text',
            timeout: FETCH_TIMEOUT_MS,
          }),
        );

        let data: unknown = response.data;
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data);
            if (typeof data === 'string') data = JSON.parse(data);
          } catch (e) {
            this.logger.error(`Failed to parse JSON: ${(e as Error).message}`);
            return [];
          }
        }

        return data as ZoomosProduct[];
      } catch (error) {
        retries--;
        if (retries === 0) {
          this.logger.error(
            `Failed to fetch chunk at offset ${offset} after ${RETRY_COUNT} retries: ${(error as Error).message}`,
          );
          throw error;
        }
        this.logger.warn(
          `Timeout/error at offset ${offset}, retrying in ${RETRY_DELAY_MS / 1000}s... (${retries} left)`,
        );
        await new Promise((res) => setTimeout(res, RETRY_DELAY_MS));
      }
    }

    return [];
  }

  private async processProducts(items: ZoomosProduct[]) {
    for (let i = 0; i < items.length; i += PROCESS_CONCURRENCY) {
      const batch = items.slice(i, i + PROCESS_CONCURRENCY);
      await Promise.allSettled(batch.map((item) => this.processSingleProduct(item)));
    }
  }

  private async processSingleProduct(item: ZoomosProduct) {
    try {
      if (!item.externalId) return;

      const categoryId = await this.ensureCategory(item.categoryPath, item.category);
      const price = typeof item.price === 'number' ? item.price : parseFloat(item.price) || 0;
      const inStock =
        this.parseAvailability(item.quantity) || this.parseAvailability(item.statusText);
      const title =
        item.model ?? [item.producer, item.sku].filter(Boolean).join(' ') ?? 'Unknown Product';

      const productData: Prisma.ProductCreateInput = {
        title,
        price,
        productCode: `zm-${item.externalId}`,
        image: '',
        images: [],
        specs: {},
        description: item.description ?? '',
        zoomosId: String(item.externalId),
        inStock,
        category: { connect: { id: categoryId } },
      };

      const product = await this.upsertProduct(String(item.externalId), productData);

      if (product.image?.includes('digitaloceanspaces')) return;
      if (!item.itemId) return;

      const mainImageUrl = `https://api.zoomos.by/img/item/${item.itemId}/0`;
      const uploadedUrl = await this.downloadAndUpload(mainImageUrl, `zoomos_${item.itemId}_0`);
      if (!uploadedUrl) return;

      await this.prisma.product.update({
        where: { id: product.id },
        data: { image: uploadedUrl, images: [uploadedUrl] },
      });

      const [extra1, extra2] = await Promise.all([
        this.downloadAndUpload(
          `https://api.zoomos.by/img/item/${item.itemId}/1`,
          `zoomos_${item.itemId}_1`,
        ),
        this.downloadAndUpload(
          `https://api.zoomos.by/img/item/${item.itemId}/2`,
          `zoomos_${item.itemId}_2`,
        ),
      ]);

      const images = [uploadedUrl, extra1, extra2].filter((u): u is string => Boolean(u));
      if (images.length > 1) {
        await this.prisma.product.update({ where: { id: product.id }, data: { images } });
      }
    } catch (error) {
      this.logger.error(`Failed to process item ${item.externalId}: ${(error as Error).message}`);
    }
  }

  private async ensureCategory(
    categoryPath: string | undefined,
    categoryName: string | undefined,
  ): Promise<number> {
    let leafName = categoryName ?? '';

    if (categoryPath) {
      const parts = categoryPath.split('>>').map((p) => p.trim());
      if (parts.length) leafName = parts[parts.length - 1];
    }

    if (!leafName) leafName = 'Uncategorized';

    const existing = await this.prisma.category.findUnique({ where: { name: leafName } });
    if (existing) return existing.id;

    try {
      const created = await this.prisma.category.create({ data: { name: leafName } });
      return created.id;
    } catch {
      const retry = await this.prisma.category.findUnique({ where: { name: leafName } });
      if (retry) return retry.id;
      throw new Error(`Cannot ensure category: ${leafName}`);
    }
  }

  private async upsertProduct(zoomosId: string, data: Prisma.ProductCreateInput) {
    const existing = await this.prisma.product.findUnique({ where: { zoomosId } });

    if (existing) {
      return this.prisma.product.update({
        where: { id: existing.id },
        data: { price: data.price, inStock: data.inStock, title: data.title },
      });
    }

    return this.prisma.product.create({ data });
  }

  private parseAvailability(quantity: string | number | undefined): boolean {
    if (quantity === undefined || quantity === null) return false;
    if (typeof quantity === 'number') return quantity > 0;
    const lower = quantity.toLowerCase();
    if (lower.includes('под заказ') || lower.includes('нет')) return false;
    const num = parseFloat(quantity.replace(/[^0-9.]/g, ''));
    return !isNaN(num) && num > 0;
  }

  private async downloadAndUpload(url: string, filename: string): Promise<string | null> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<ArrayBuffer>(url, {
          responseType: 'arraybuffer',
          timeout: FETCH_TIMEOUT_MS,
        }),
      );

      const contentType =
        (response.headers as Record<string, string>)['content-type'] ?? 'image/jpeg';
      if (!contentType.startsWith('image/')) return null;

      const buffer = Buffer.from(response.data);
      return await this.s3Service.uploadFromBuffer(buffer, filename, contentType);
    } catch (error) {
      this.logger.error(`Failed to download/upload image ${url}: ${(error as Error).message}`);
      return null;
    }
  }
}
