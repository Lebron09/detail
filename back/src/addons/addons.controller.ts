import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  Logger,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

import { CreateAddonGroupDto } from './dto/create-addon-group.dto';
import { UpdateAddonGroupDto } from './dto/update-addon-group.dto';
import { AddonGroupEntity } from './entities/addon.entity';
import { AddonsService } from './addons.service';

@ApiTags('addons')
@Controller('addons')
@UseInterceptors(ClassSerializerInterceptor)
export class AddonsController {
  private readonly logger = new Logger(AddonsController.name);

  constructor(private readonly addonsService: AddonsService) { }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create addon group (Admin only)' })
  @ApiResponse({ status: 201, type: AddonGroupEntity })
  async create(@Body() createAddonGroupDto: CreateAddonGroupDto) {
    const group = await this.addonsService.create(createAddonGroupDto);
    return new AddonGroupEntity(group);
  }

  @Get()
  @ApiOperation({ summary: 'Get all addon groups' })
  @ApiResponse({ status: 200, type: [AddonGroupEntity] })
  async findAll(@Query('categoryId') categoryId?: string, @Query('productId') productId?: string) {
    const groups = await this.addonsService.findAll(categoryId ? +categoryId : undefined, productId ? +productId : undefined);
    return groups.map((g) => new AddonGroupEntity(g));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get addon group by id' })
  @ApiResponse({ status: 200, type: AddonGroupEntity })
  async findOne(@Param('id') id: string) {
    const group = await this.addonsService.findOne(+id);
    return new AddonGroupEntity(group);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update addon group (Admin only)' })
  @ApiResponse({ status: 200, type: AddonGroupEntity })
  async update(@Param('id') id: string, @Body() updateAddonGroupDto: UpdateAddonGroupDto) {
    const group = await this.addonsService.update(+id, updateAddonGroupDto);
    return new AddonGroupEntity(group);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete addon group (Admin only)' })
  @ApiResponse({ status: 200, type: AddonGroupEntity })
  async remove(@Param('id') id: string) {
    const group = await this.addonsService.remove(+id);
    return new AddonGroupEntity(group);
  }
}
