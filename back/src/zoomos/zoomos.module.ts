import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { FilesModule } from '../files/files.module';
import { PrismaModule } from '../prisma/prisma.module';

import { ZoomosController } from './zoomos.controller';
import { ZoomosService } from './zoomos.service';

@Module({
  imports: [HttpModule, ScheduleModule.forRoot(), PrismaModule, FilesModule],
  providers: [ZoomosService],
  controllers: [ZoomosController],
  exports: [ZoomosService],
})
export class ZoomosModule {}
