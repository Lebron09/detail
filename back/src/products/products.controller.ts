import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { extractSpecsFromQuery } from '../common/utils/query-specs.util';

import { CreateProductDto } from './dto/create-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductEntity } from './entities/product.entity';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
@UseInterceptors(ClassSerializerInterceptor)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) { }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create product (Admin only)' })
  @ApiResponse({ status: 201, description: 'Product created', type: ProductEntity })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async create(@Body() createProductDto: CreateProductDto) {
    const product = await this.productsService.create(createProductDto);
    return new ProductEntity(product);
  }

  @Get('filters')
  @ApiOperation({ summary: 'Get available filters for category' })
  @ApiResponse({ status: 200, description: 'Available filters' })
  getFilters(@Query('categoryId') categoryId?: number, @Query('category') category?: string) {
    return this.productsService.getFilters(categoryId ? +categoryId : undefined, category);
  }

  @Get('brands')
  @ApiOperation({ summary: 'Get unique brands for admin filter' })
  @ApiResponse({ status: 200, description: 'List of unique brands' })
  getBrands() {
    return this.productsService.getBrands();
  }

  @Get('list-ids')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lightweight product list for selects (Admin only)' })
  listForSelect(
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('limit') limit?: string,
  ) {
    return this.productsService.listForSelect({
      search: search || undefined,
      categoryId: categoryId ? +categoryId : undefined,
      limit: limit ? +limit : 50,
    });
  }

  @Get()
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(30000)
  @ApiOperation({ summary: 'Get all products with filters and pagination' })
  @ApiResponse({ status: 200, description: 'Paginated list of products' })
  findAll(@Query() filters: FilterProductDto, @Req() req: Request) {
    const specs = extractSpecsFromQuery(req);
    if (specs) filters.specs = specs;
    return this.productsService.findAll(filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by id' })
  @ApiResponse({ status: 200, description: 'Product details', type: ProductEntity })
  async findOne(@Param('id') id: string) {
    const numericId = +id;
    if (isNaN(numericId)) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    const product = await this.productsService.findOne(numericId);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    if (product.variants) {
      (product as any).variants = product.variants.map((v: any) => new ProductEntity(v));
    }
    return new ProductEntity(product as any);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update product (Admin only)' })
  @ApiResponse({ status: 200, description: 'Product updated', type: ProductEntity })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    const product = await this.productsService.update(+id, updateProductDto);
    return new ProductEntity(product);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete product (Admin only)' })
  @ApiResponse({ status: 200, description: 'Product deleted', type: ProductEntity })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async remove(@Param('id') id: string) {
    const product = await this.productsService.remove(+id);
    return new ProductEntity(product);
  }
}
