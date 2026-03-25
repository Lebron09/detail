import { HttpModule } from '@nestjs/axios';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from '../prisma/prisma.module';

import { AmocrmController } from './amocrm.controller';
import { AmocrmProcessor } from './amocrm.processor';
import { AmocrmService } from './amocrm.service';

@Module({
  imports: [
    HttpModule,
    ConfigModule,
    PrismaModule,
    BullModule.registerQueue({
      name: 'amocrm',
    }),
  ],
  controllers: [AmocrmController],
  providers: [AmocrmService, AmocrmProcessor],
  exports: [AmocrmService, BullModule],
})
export class AmocrmModule {}
