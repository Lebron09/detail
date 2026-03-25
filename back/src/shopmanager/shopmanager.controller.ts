import { Controller, Post, Body, Headers, HttpCode } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';

import { ShopmanagerService } from './shopmanager.service';

@ApiExcludeController()
@Controller('shopmanager')
export class ShopmanagerController {
  constructor(private readonly shopmanagerService: ShopmanagerService) {}

  @Post('sync')
  @HttpCode(200)
  async sync(@Body() body: any, @Headers('smkey') smKey: string) {
    return this.shopmanagerService.sync(body, smKey);
  }
}
