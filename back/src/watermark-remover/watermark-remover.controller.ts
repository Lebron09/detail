import { InjectQueue } from '@nestjs/bullmq';
import { Body, Controller, Get, Logger, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JobType, Queue } from 'bullmq';

import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('watermark-remover')
@Controller('watermark-remover')
export class WatermarkRemoverController {
  private readonly logger = new Logger(WatermarkRemoverController.name);

  constructor(
    @InjectQueue('watermark-remover') private readonly watermarkQueue: Queue,
    private readonly prisma: PrismaService,
  ) {}

  @Post('queue')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add watermark removal job (Admin only)' })
  async addToQueue(
    @Body()
    body: {
      type: 'single' | 'product' | 'product-variants' | 'all';
      productId?: number;
      imageUrl?: string;
      limit?: number;
      force?: boolean;
    },
  ) {
    this.logger.log(`Received watermark removal request: ${JSON.stringify(body)}`);

    const { type, productId, imageUrl, limit, force } = body;

    let jobName: string;
    let jobData: Record<string, unknown>;

    switch (type) {
      case 'single':
        if (!productId || !imageUrl) {
          throw new Error('productId and imageUrl are required for type "single"');
        }
        jobName = 'remove-single';
        jobData = { productId, imageUrl };
        break;
      case 'product':
        if (!productId) throw new Error('productId is required for type "product"');
        jobName = 'remove-product';
        jobData = { productId };
        break;
      case 'product-variants':
        if (!productId) throw new Error('productId is required for type "product-variants"');
        jobName = 'remove-product-variants';
        jobData = { productId };
        break;
      case 'all':
        jobName = 'remove-all';
        jobData = { limit: Math.min(limit ?? 500, 20000), force: !!force };
        break;
      default:
        throw new Error(`Unknown type: ${type}`);
    }

    const job = await this.watermarkQueue.add(jobName, jobData);

    return {
      message: 'Job added to queue',
      jobId: job.id,
      jobName,
      type,
    };
  }

  @Get('jobs')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get watermark remover queue status (Admin only)' })
  async getJobs() {
    const jobTypes: JobType[] = ['active', 'waiting', 'completed', 'failed', 'delayed'];

    const jobs = await this.watermarkQueue.getJobs(jobTypes, 0, 50);

    const result = await Promise.all(
      jobs.map(async (job) => {
        const state = await job.getState();
        return {
          id: job.id,
          name: job.name,
          data: job.data,
          state,
          progress: job.progress,
          failedReason: job.failedReason,
          processedOn: job.processedOn,
          finishedOn: job.finishedOn,
          timestamp: job.timestamp,
        };
      }),
    );

    result.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    const counts = await this.watermarkQueue.getJobCounts(
      'active',
      'waiting',
      'completed',
      'failed',
      'delayed',
    );

    return { jobs: result, counts };
  }

  @Get('stats')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get watermark processing stats (Admin only)' })
  async getStats() {
    const [total, processed] = await Promise.all([
      this.prisma.product.count({ where: { isMainVariant: true } }),
      this.prisma.product.count({ where: { isMainVariant: true, watermarkProcessedAt: { not: null } } }),
    ]);
    return { total, processed, remaining: total - processed };
  }
}
