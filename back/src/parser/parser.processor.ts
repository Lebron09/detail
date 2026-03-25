import { Processor, WorkerHost } from '@nestjs/bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Job, Queue } from 'bullmq';

import { ProductsService } from '../products/products.service';

import { ParserService } from './parser.service';

// Product from findManyByProductCodes / findManyByGroupId has groupId and isMainVariant
interface ProductWithGroup {
  productCode: string;
  groupId: string | null;
  isMainVariant: boolean;
}

interface ImportProductJobData {
  url: string;
  categoryId: number;
  parentGroupId?: string | null;
  noVariants?: boolean;
}

interface ImportCategoryJobData {
  url: string;
  categoryId: number;
  limit?: number;
}

type ParserJobData = ImportProductJobData | ImportCategoryJobData;

@Processor('parser')
export class ParserProcessor extends WorkerHost {
  private readonly logger = new Logger(ParserProcessor.name);

  constructor(
    private readonly parserService: ParserService,
    private readonly productsService: ProductsService,
    @InjectQueue('parser') private readonly parserQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<ParserJobData>): Promise<void> {
    this.logger.log(`Processing job ${job.id} of type ${job.name}`);

    switch (job.name) {
      case 'import-product':
        return this.handleImportProduct(job as Job<ImportProductJobData>);
      case 'import-category':
        return this.handleImportCategory(job as Job<ImportCategoryJobData>);
      default:
        throw new Error(`Unknown job name: ${job.name}`);
    }
  }

  private async handleImportProduct(job: Job<ImportProductJobData>): Promise<void> {
    const { url, categoryId, parentGroupId, noVariants } = job.data;
    this.logger.log(`Parsing product: ${url} (Parent Group: ${parentGroupId ?? 'none'})`);

    try {
      const data = await this.parserService.parseProduct(url);
      const slug =
        url.split('/').length > 3
          ? url.split('/').pop()!
          : data.title.replace(/\s+/g, '-').toLowerCase();

      const existingProduct = (await this.productsService.findOneByProductCode(slug)) as
        | (ProductWithGroup & { id: number })
        | null;

      let groupId: string | null = parentGroupId ?? null;
      let isMainVariant = !parentGroupId;

      // Preserve existing group if the product already belongs to one
      if (!parentGroupId && existingProduct?.groupId) {
        groupId = existingProduct.groupId;
        isMainVariant = existingProduct.isMainVariant;
      }

      // Try to join existing group via known variant siblings
      if (!groupId && data.variants && data.variants.length > 0) {
        const variantSlugs = data.variants
          .map((v) => (v.url.split('/').length > 3 ? v.url.split('/').pop() : ''))
          .filter((s): s is string => Boolean(s));

        const existingVariants = (await this.productsService.findManyByProductCodes(
          variantSlugs,
        )) as ProductWithGroup[];
        const foundGroup = existingVariants.find((v) => v.groupId);
        if (foundGroup?.groupId) {
          groupId = foundGroup.groupId;
          isMainVariant = false;
        }
      }

      const productData: Prisma.ProductCreateInput = {
        title: data.title,
        price: data.price,
        description: data.description || '',
        specs: data.specs,
        productCode: slug || `imported-${Date.now()}`,
        image: data.image || (data.images && data.images.length > 0 ? data.images[0] : ''),
        images: data.images && data.images.length > 0 ? data.images : [data.image || ''],
        category: { connect: { id: categoryId ? Number(categoryId) : 1 } },
        groupId,
        isMainVariant,
      };

      // Ensure at least one main variant in a group
      if (groupId && !isMainVariant) {
        const groupMembers = (await this.productsService.findManyByGroupId(
          groupId,
        )) as ProductWithGroup[];
        if (!groupMembers.some((m) => m.isMainVariant)) {
          productData.isMainVariant = true;
        }
      }

      const savedProduct = (await this.productsService.upsertByProductCode(
        slug,
        productData,
      )) as ProductWithGroup & { id: number };
      this.logger.log(
        `Product saved: ${data.title} (Group: ${savedProduct.groupId}, Main: ${savedProduct.isMainVariant})`,
      );

      // Queue variant imports only for top-level (non-variant) products
      if (!parentGroupId && data.variants && data.variants.length > 0 && !noVariants) {
        const targetGroupId = savedProduct.groupId ?? savedProduct.productCode;

        if (!savedProduct.groupId) {
          await this.productsService.update(savedProduct.id, {
            groupId: targetGroupId,
            isMainVariant: true,
          });
        }

        this.logger.log(
          `Found ${data.variants.length} variants for ${data.title}. Queueing with group ${targetGroupId}...`,
        );

        const variantJobs = data.variants.map((v) => ({
          name: 'import-product',
          data: { url: v.url, categoryId, parentGroupId: targetGroupId },
          opts: { delay: 1000 + Math.random() * 2000 },
        }));

        await this.parserQueue.addBulk(variantJobs);
      }
    } catch (error) {
      this.logger.error(`Failed to parse product ${url}: ${(error as Error).message}`);
      throw error;
    }
  }

  private async handleImportCategory(job: Job<ImportCategoryJobData>): Promise<void> {
    const { url, categoryId, limit } = job.data;
    const effectiveLimit = limit ?? 50;
    this.logger.log(`[Job ${job.id}] Parsing category: ${url} with limit ${effectiveLimit}`);

    const { links: productUrls } = await this.parserService.parseCategory(url, effectiveLimit);
    this.logger.log(
      `[Job ${job.id}] Found ${productUrls.length} products. Queueing individual jobs...`,
    );

    const jobs = productUrls.map((pUrl) => ({
      name: 'import-product',
      data: { url: pUrl, categoryId },
      opts: { delay: 1000 + Math.random() * 2000 },
    }));

    await this.parserQueue.addBulk(jobs);
    this.logger.log(`[Job ${job.id}] Successfully queued ${jobs.length} product import jobs.`);
  }
}
