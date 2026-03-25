import { Processor, WorkerHost } from '@nestjs/bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job, Queue } from 'bullmq';

import { PrismaService } from '../prisma/prisma.service';
import { ProductsService } from '../products/products.service';

import { WatermarkRemoverService } from './watermark-remover.service';

interface RemoveSingleJobData {
  productId: number;
  imageUrl: string;
}

interface RemoveProductJobData {
  productId: number;
}

interface RemoveAllJobData {
  limit?: number;
  force?: boolean;
}

type WatermarkJobData = RemoveSingleJobData | RemoveProductJobData | RemoveAllJobData;

@Processor('watermark-remover', { concurrency: 3 })
export class WatermarkRemoverProcessor extends WorkerHost {
  private readonly logger = new Logger(WatermarkRemoverProcessor.name);

  constructor(
    private readonly watermarkService: WatermarkRemoverService,
    private readonly productsService: ProductsService,
    private readonly prisma: PrismaService,
    @InjectQueue('watermark-remover') private readonly queue: Queue,
  ) {
    super();
  }

  async process(job: Job<WatermarkJobData>): Promise<void> {
    this.logger.log(`Processing job ${job.id} of type ${job.name}`);

    switch (job.name) {
      case 'remove-single':
        return this.handleRemoveSingle(job as Job<RemoveSingleJobData>);
      case 'remove-product':
        return this.handleRemoveProduct(job as Job<RemoveProductJobData>);
      case 'remove-product-variants':
        return this.handleRemoveProductVariants(job as Job<RemoveProductJobData>);
      case 'remove-all':
        return this.handleRemoveAll(job as Job<RemoveAllJobData>);
      default:
        throw new Error(`Unknown job name: ${job.name}`);
    }
  }

  private async handleRemoveSingle(job: Job<RemoveSingleJobData>): Promise<void> {
    const { productId, imageUrl } = job.data;
    const product = await this.productsService.findOne(productId);
    if (!product) {
      this.logger.warn(`Product ${productId} not found`);
      return;
    }

    const newUrl = await this.watermarkService.removeWatermark(imageUrl);
    if (!newUrl) {
      throw new Error(`Failed to remove watermark from ${imageUrl}`);
    }

    const allImages = [product.image, ...(product.images || [])].filter(Boolean);
    const uniqueImages = [...new Set(allImages)];
    const updated = uniqueImages.map((url) => (url === imageUrl ? newUrl : url));

    await this.productsService.update(productId, {
      image: updated[0] ?? product.image,
      images: updated,
    });

    this.logger.log(`Updated product ${productId} with de-watermarked image`);
  }

  private async handleRemoveProduct(job: Job<RemoveProductJobData>): Promise<void> {
    const { productId } = job.data;
    const product = await this.productsService.findOne(productId);
    if (!product) {
      this.logger.warn(`Product ${productId} not found`);
      return;
    }

    const allImages = [product.image, ...(product.images || [])].filter(Boolean);
    const uniqueImages = [...new Set(allImages)];

    const updated: string[] = [];
    for (const url of uniqueImages) {
      if (!url || url.startsWith('data:')) continue;
      try {
        const newUrl = await this.watermarkService.removeWatermark(url);
        updated.push(newUrl ?? url);
      } catch (e) {
        this.logger.warn(`Failed for ${url}: ${(e as Error).message}`);
        updated.push(url);
      }
    }

    if (updated.length > 0) {
      await this.productsService.update(productId, {
        image: updated[0],
        images: updated,
        watermarkProcessedAt: new Date(),
      });
      this.logger.log(`Updated product ${productId} with ${updated.length} de-watermarked images`);
    }
  }

  private async handleRemoveProductVariants(job: Job<RemoveProductJobData>): Promise<void> {
    const { productId } = job.data;
    const product = await this.productsService.findOne(productId);
    if (!product) {
      this.logger.warn(`Product ${productId} not found`);
      return;
    }

    const groupId = product.groupId ?? product.productCode;
    const variants = await this.productsService.findManyByGroupId(groupId);
    const productIds = variants.map((v) => v.id);

    for (const pid of productIds) {
      await this.queue.add('remove-product', { productId: pid }, { delay: 500 });
    }

    this.logger.log(`Queued ${productIds.length} products for watermark removal`);
  }

  private async handleRemoveAll(job: Job<RemoveAllJobData>): Promise<void> {
    const limit = Math.min(job.data.limit ?? 500, 20000);
    const force = job.data.force ?? false;
    const where: { isMainVariant: true; watermarkProcessedAt?: null } = { isMainVariant: true };
    if (!force) where.watermarkProcessedAt = null;

    const products = await this.prisma.product.findMany({
      where,
      select: { id: true, groupId: true },
      orderBy: { id: 'asc' },
      take: Math.max(limit * 3, 60000),
    });

    const seenGroups = new Set<string>();
    const toProcess: number[] = [];

    for (const p of products) {
      if (toProcess.length >= limit) break;
      const gid = p.groupId ?? `single-${p.id}`;
      if (!seenGroups.has(gid)) {
        seenGroups.add(gid);
        toProcess.push(p.id);
      }
    }

    const bulkJobs = toProcess.map((productId, i) => ({
      name: 'remove-product' as const,
      data: { productId },
      opts: { delay: 50 * (i % 20) },
    }));
    await this.queue.addBulk(bulkJobs);

    this.logger.log(`Queued ${toProcess.length} products for watermark removal (limit ${limit})`);
  }
}
