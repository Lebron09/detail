import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsDate, IsNumber, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Samsung TV 55"', description: 'Product title' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Product description', description: 'Product description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 999.99, description: 'Product price' })
  @IsNumber()
  price: number;

  @ApiProperty({ example: 1200.0, description: 'Old price before discount', required: false })
  @IsNumber()
  @IsOptional()
  oldPrice?: number;

  @ApiProperty({ example: 15, description: 'Discount percentage', required: false })
  @IsNumber()
  @IsOptional()
  discount?: number;

  @ApiProperty({
    example: 'https://example.com/tv.jpg',
    description: 'Product image URL (primary)',
  })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({
    example: ['https://example.com/tv.jpg'],
    description: 'Product images',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @ApiProperty({ example: 1, description: 'Category ID' })
  @IsNumber()
  categoryId: number;

  @ApiProperty({ example: 'SAM-TV-55-2023', description: 'Unique product code' })
  @IsString()
  productCode: string;

  @ApiProperty({ example: 4.5, description: 'Product rating', default: 0, required: false })
  @IsNumber()
  @IsOptional()
  rating?: number;

  @ApiProperty({ example: 100, description: 'Number of reviews', default: 0, required: false })
  @IsNumber()
  @IsOptional()
  reviewCount?: number;

  @ApiProperty({
    example: true,
    description: 'Is product in stock',
    default: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  inStock?: boolean;

  @ApiProperty({
    example: false,
    description: 'Is product a hit/bestseller',
    default: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isHit?: boolean;

  @ApiProperty({ example: true, description: 'Is product new', default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isNew?: boolean;

  @ApiProperty({
    example: { resolution: '4K', brand: 'Samsung' },
    description: 'Product specifications (JSON)',
  })
  @IsOptional()
  @IsObject()
  specs?: Record<string, unknown>;

  @ApiProperty({ example: 'group-123', description: 'Group ID for variants', required: false })
  @IsString()
  @IsOptional()
  groupId?: string | null;

  @ApiProperty({ example: true, description: 'Is main variant', default: true, required: false })
  @IsBoolean()
  @IsOptional()
  isMainVariant?: boolean;

  @ApiProperty({ example: '12345', description: 'Zoomos ID', required: false, nullable: true })
  @IsString()
  @IsOptional()
  zoomosId?: string | null;

  @ApiProperty({
    description: 'Product variants (for admin panel editing compatibility)',
    required: false,
  })
  @IsArray()
  @IsOptional()
  variants?: any[];

  @ApiProperty({ description: 'When watermark was removed from all images', required: false })
  @IsOptional()
  @IsDate()
  watermarkProcessedAt?: Date | null;

  @ApiProperty({
    example: [1, 2, 3],
    description: 'Complementary product IDs',
    required: false,
    type: [Number],
  })
  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  complementaryProductIds?: number[];
}
