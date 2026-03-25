import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { PaginationDto } from '../../common/dto/pagination.dto';

class FilterProductBaseDto {
  @ApiProperty({ example: 1, description: 'Filter by exact ID or list of IDs', required: false })
  @IsOptional()
  id?: number | number[];

  @ApiProperty({ example: 1, description: 'Filter by Category ID', required: false })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  categoryId?: number;

  @ApiProperty({ example: 'electronics', description: 'Filter by Category Slug', required: false })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ example: 100, description: 'Minimum price', required: false })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  minPrice?: number;

  @ApiProperty({ example: 2000, description: 'Maximum price', required: false })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  maxPrice?: number;

  @ApiProperty({ example: 'Samsung', description: 'Search term (title or code)', required: false })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiProperty({ example: true, description: 'Filter by Hit products', required: false })
  @IsOptional()
  @Type(() => Boolean)
  isHit?: boolean;

  @ApiProperty({ example: true, description: 'Filter by New products', required: false })
  @IsOptional()
  @Type(() => Boolean)
  isNew?: boolean;

  @ApiProperty({ example: true, description: 'Filter by On Sale products', required: false })
  @IsOptional()
  @Type(() => Boolean)
  onSale?: boolean;

  @ApiProperty({ example: true, description: 'Filter by In Stock products', required: false })
  @IsOptional()
  @Type(() => Boolean)
  inStock?: boolean;

  @ApiProperty({ example: 'Samsung', description: 'Filter by Brand', required: false })
  @IsString()
  @IsOptional()
  brand?: string;

  @ApiProperty({ example: 'iphone-15-pro', description: 'Filter by Group ID', required: false })
  @IsString()
  @IsOptional()
  groupId?: string;

  @ApiProperty({
    example: { color: 'red', storage: '128GB' },
    description: 'Filter by dynamic specs',
    required: false,
  })
  @IsOptional()
  specs?: Record<string, string | string[]>;

  @ApiProperty({ example: 'price', description: 'Sort by field', required: false })
  @IsString()
  @IsOptional()
  sortBy?: 'price' | 'rating' | 'newest' | 'popularity' | 'brand' | 'title';

  @ApiProperty({ example: 'asc', description: 'Sort order', required: false })
  @IsString()
  @IsOptional()
  sortOrder?: 'asc' | 'desc';

  @IsString()
  @IsOptional()
  _sort?: string;

  @IsString()
  @IsOptional()
  _order?: string;
}

export class FilterProductDto extends IntersectionType(FilterProductBaseDto, PaginationDto) { }
