import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Job } from 'bullmq';
import * as nodemailer from 'nodemailer';

import { EMAIL_QUEUE } from './email.constants';
import { OrderEmailJobData } from './email.service';

@Processor(EMAIL_QUEUE)
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    super();
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT') ?? 587,
      secure: this.configService.get<boolean>('SMTP_SECURE') ?? false,
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    });
  }

  async process(job: Job<OrderEmailJobData>): Promise<void> {
    const { orderId, userEmail, userName, total, itemsCount } = job.data;

    const smtpHost = this.configService.get<string>('SMTP_HOST');
    if (!smtpHost) {
      this.logger.warn(`SMTP not configured — skipping email for order #${orderId}`);
      return;
    }

    this.logger.log(`Sending order confirmation email: Order #${orderId} to ${userEmail}`);

    const from = this.configService.get<string>('SMTP_FROM') ?? 'TechnoHaos <noreply@technohaos.by>';

    await this.transporter.sendMail({
      from,
      to: userEmail,
      subject: `Заказ #${orderId} принят — TechnoHaos`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #1a1a2e;">Ваш заказ принят!</h2>
          <p>Здравствуйте, <strong>${userName}</strong>!</p>
          <p>Ваш заказ <strong>#${orderId}</strong> успешно оформлен и передан в обработку.</p>
          <table style="width:100%; border-collapse:collapse; margin: 16px 0;">
            <tr style="background:#f5f5f5;">
              <td style="padding:8px 12px;">Товаров:</td>
              <td style="padding:8px 12px;"><strong>${itemsCount} шт.</strong></td>
            </tr>
            <tr>
              <td style="padding:8px 12px;">Сумма заказа:</td>
              <td style="padding:8px 12px;"><strong>${Number(total).toLocaleString('ru-RU')} BYN</strong></td>
            </tr>
          </table>
          <p>Наш менеджер свяжется с вами в ближайшее время.</p>
          <hr style="border:none; border-top:1px solid #eee; margin:24px 0;" />
          <p style="color:#888; font-size:12px;">
            TechnoHaos — интернет-магазин техники в Минске<br/>
            ул. Киселева, д. 14 | +375 29 220-81-20
          </p>
        </div>
      `,
    });

    this.logger.log(`Email sent: Order #${orderId} → ${userEmail}`);
  }
}
