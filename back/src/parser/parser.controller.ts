import { InjectQueue } from '@nestjs/bullmq';
import { Body, Controller, Get, Logger, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JobType, Queue } from 'bullmq';

import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('parser')
@Controller('parser')
export class ParserController {
  private readonly logger = new Logger(ParserController.name);

  constructor(@InjectQueue('parser') private readonly parserQueue: Queue) { }

  @Post('import')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Start parsing job (Admin only)' })
  async import(
    @Body()
    body: {
      url: string;
      type: 'product' | 'category';
      categoryId?: number;
      limit?: number;
      noVariants?: boolean;
    },
  ) {
    this.logger.log(`Received import request: ${JSON.stringify(body)}`);

    const jobName = body.type === 'category' ? 'import-category' : 'import-product';

    const job = await this.parserQueue.add(jobName, {
      url: body.url,
      categoryId: body.categoryId,
      limit: body.limit,
      noVariants: body.noVariants,
    });

    return {
      message: 'Job added to queue',
      jobId: job.id,
      jobName,
      url: body.url,
      limit: body.limit,
    };
  }

  @Get('jobs')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get parser queue status (Admin only)' })
  async getJobs(@Query('types') types?: string) {
    const jobTypes: JobType[] = (types?.split(',') as JobType[]) || [
      'active',
      'waiting',
      'completed',
      'failed',
      'delayed',
    ];

    const jobs = await this.parserQueue.getJobs(jobTypes, 0, 50);

    const result = await Promise.all(
      jobs.map(async (job) => {
        const state = await job.getState();
        return {
          id: job.id,
          name: job.name,
          data: {
            url: job.data.url,
            categoryId: job.data.categoryId,
            limit: job.data.limit,
            parentGroupId: job.data.parentGroupId,
          },
          state,
          progress: job.progress,
          failedReason: job.failedReason,
          processedOn: job.processedOn,
          finishedOn: job.finishedOn,
          timestamp: job.timestamp,
        };
      }),
    );

    // Sort by timestamp descending
    result.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    const counts = await this.parserQueue.getJobCounts(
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
  @ApiOperation({ summary: 'Get queue counts (Admin only)' })
  async getStats() {
    return this.parserQueue.getJobCounts('active', 'waiting', 'completed', 'failed', 'delayed');
  }
}
