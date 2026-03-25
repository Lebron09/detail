import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { FilesModule } from '../files/files.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ProductsModule } from '../products/products.module';

import { WatermarkRemoverController } from './watermark-remover.controller';
import { WatermarkRemoverProcessor } from './watermark-remover.processor';
import { WatermarkRemoverService } from './watermark-remover.service';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'watermark-remover' }),
    PrismaModule,
    FilesModule,
    ProductsModule,
  ],
  controllers: [WatermarkRemoverController],
  providers: [WatermarkRemoverService, WatermarkRemoverProcessor],
  exports: [WatermarkRemoverService],
})
export class WatermarkRemoverModule {}
