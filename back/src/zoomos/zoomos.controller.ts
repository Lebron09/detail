import { Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

import { ZoomosService } from './zoomos.service';

@ApiTags('Zoomos')
@Controller('zoomos')
export class ZoomosController {
  constructor(private readonly zoomosService: ZoomosService) {}

  @Post('sync')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Manually trigger Zoomos pricelist sync (Admin only)' })
  async sync() {
    return this.zoomosService.syncPricelist();
  }
}
