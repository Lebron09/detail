import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { CategoriesModule } from '../categories/categories.module';
import { ProductsModule } from '../products/products.module';

import { ParserController } from './parser.controller';
import { ParserProcessor } from './parser.processor';
import { ParserService } from './parser.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'parser',
    }),
    ProductsModule,
    CategoriesModule,
  ],
  controllers: [ParserController],
  providers: [ParserService, ParserProcessor],
  exports: [ParserService],
})
export class ParserModule {}
