import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';

import { EMAIL_QUEUE } from './email.constants';

export interface OrderEmailJobData {
  orderId: number;
  userEmail: string;
  userName: string;
  total: number;
  itemsCount: number;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(@InjectQueue(EMAIL_QUEUE) private readonly emailQueue: Queue) {}

  async queueOrderConfirmation(data: OrderEmailJobData): Promise<void> {
    await this.emailQueue.add('order.created', data, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
    });
    this.logger.log(`Order confirmation email queued for order #${data.orderId}`);
  }
}
