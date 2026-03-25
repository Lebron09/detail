import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

import { PrismaService } from '../prisma/prisma.service';

import { AmocrmService } from './amocrm.service';

interface AmocrmJobData {
  orderId: number;
  extraData?: Record<string, unknown>;
}

@Processor('amocrm')
export class AmocrmProcessor extends WorkerHost {
  private readonly logger = new Logger(AmocrmProcessor.name);

  constructor(
    private readonly amocrmService: AmocrmService,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  async process(job: Job<AmocrmJobData>): Promise<void> {
    this.logger.log(`Processing job ${job.id} of type ${job.name}`);

    if (job.name === 'create-lead') {
      const { orderId, extraData } = job.data;

      try {
        const order = await this.prisma.order.findUnique({
          where: { id: orderId },
          include: {
            items: { include: { product: true } },
            user: true,
          },
        });

        if (!order) {
          this.logger.error(`Order with ID ${orderId} not found`);
          return;
        }

        const amocrmId = await this.amocrmService.handleOrder(order, extraData);

        if (amocrmId) {
          await this.prisma.order.update({
            where: { id: order.id },
            data: { amocrmId },
          });
          this.logger.log(`Updated Order #${order.id} with AmoCRM ID ${amocrmId}`);
        }
      } catch (error) {
        this.logger.error(`Failed to process AmoCRM lead for order ${orderId}`, error);
        throw error; // Let BullMQ handle retries
      }
    }
  }
}
