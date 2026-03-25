import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { Role, Prisma } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { WarrantiesService } from './warranties.service';

@ApiTags('warranties')
@Controller('warranties')
export class WarrantiesController {
    constructor(private readonly warrantiesService: WarrantiesService) { }

    @Get()
    @ApiOperation({ summary: 'Get all warranty groups and their items' })
    findAll() {
        return this.warrantiesService.findAllGroups();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a specific warranty group by ID' })
    findOne(@Param('id') id: string) {
        return this.warrantiesService.findGroupById(+id);
    }

    @Post()
    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Create a new warranty group' })
    createGroup(@Body() data: Prisma.WarrantyGroupCreateInput) {
        return this.warrantiesService.createGroup(data);
    }

    @Patch(':id')
    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Update a warranty group' })
    updateGroup(@Param('id') id: string, @Body() data: Prisma.WarrantyGroupUpdateInput) {
        return this.warrantiesService.updateGroup(+id, data);
    }

    @Delete(':id')
    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Delete a warranty group' })
    deleteGroup(@Param('id') id: string) {
        return this.warrantiesService.deleteGroup(+id);
    }

    // --- Items ---

    @Post(':groupId/items')
    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Create a new warranty item within a group' })
    createItem(@Param('groupId') groupId: string, @Body() data: Prisma.WarrantyItemCreateWithoutGroupInput) {
        return this.warrantiesService.createItem(+groupId, data);
    }

    @Patch('items/:id')
    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Update a warranty item' })
    updateItem(@Param('id') id: string, @Body() data: Prisma.WarrantyItemUpdateInput) {
        return this.warrantiesService.updateItem(+id, data);
    }

    @Delete('items/:id')
    @ApiBearerAuth()
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Delete a warranty item' })
    deleteItem(@Param('id') id: string) {
        return this.warrantiesService.deleteItem(+id);
    }
}
