import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';

import { AddonsController } from './addons.controller';
import { AddonsService } from './addons.service';

@Module({
  imports: [PrismaModule],
  controllers: [AddonsController],
  providers: [AddonsService],
  exports: [AddonsService],
})
export class AddonsModule {}
