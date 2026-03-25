import { Module } from '@nestjs/common';
import { ShopmanagerController } from './shopmanager.controller';
import { ShopmanagerService } from './shopmanager.service';

@Module({
  controllers: [ShopmanagerController],
  providers: [ShopmanagerService],
})
export class ShopmanagerModule {}
