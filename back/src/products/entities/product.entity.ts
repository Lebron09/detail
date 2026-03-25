import { ApiProperty } from '@nestjs/swagger';
import { Prisma, Product } from '@prisma/client';
import { Expose, Transform, Type } from 'class-transformer';

import { CategoryEntity } from '../../categories/entities/category.entity';

export class ProductEntity implements Product {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Samsung TV 55"' })
  title: string;

  @ApiProperty({ example: 999.99, type: Number })
  @Transform(({ value }) => Number(value))
  price: Prisma.Decimal;

  @ApiProperty({ example: 1200.0, required: false, nullable: true, type: Number })
  @Transform(({ value }) => (value ? Number(value) : null))
  oldPrice: Prisma.Decimal | null;

  @ApiProperty({ example: 15, required: false, nullable: true })
  discount: number | null;

  @ApiProperty({ example: 'https://example.com/tv.jpg' })
  image: string;

  @ApiProperty({ example: ['https://example.com/tv.jpg'] })
  images: string[];

  @ApiProperty({ example: 'SAM-TV-55-2023' })
  productCode: string;

  @ApiProperty({ required: false, nullable: true })
  zoomosId: string | null;

  @ApiProperty({ example: 4.5, type: Number })
  @Transform(({ value }) => Number(value))
  rating: Prisma.Decimal;

  @ApiProperty({ example: 100 })
  reviewCount: number;

  @ApiProperty({ example: true })
  inStock: boolean;

  @ApiProperty({ example: false })
  isHit: boolean;

  @ApiProperty({ example: true })
  isNew: boolean;

  @ApiProperty({ example: { resolution: '4K', brand: 'Samsung' } })
  specs: Prisma.JsonValue;

  @ApiProperty({ example: 'Samsung', required: false, nullable: true })
  brand: string | null;

  @ApiProperty({ example: 'Description of the product', nullable: true, required: false })
  description: string | null;

  @ApiProperty({ example: 1 })
  categoryId: number;

  @ApiProperty({ type: () => CategoryEntity })
  @Type(() => CategoryEntity)
  category?: CategoryEntity;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ example: true })
  isMainVariant: boolean;

  @ApiProperty({ example: 'iphone-15-pro', required: false, nullable: true })
  groupId: string | null;

  @ApiProperty({ required: false, nullable: true })
  watermarkProcessedAt: Date | null;

  @ApiProperty({ type: () => [ProductEntity], required: false })
  @Expose()
  @Type(() => ProductEntity)
  variants?: ProductEntity[];

  @ApiProperty({ type: () => [ProductEntity], required: false })
  @Expose()
  @Type(() => ProductEntity)
  complementaryProducts?: ProductEntity[];

  @ApiProperty({ type: [Number], required: false })
  @Expose()
  @Transform(({ obj }) => obj.complementaryProducts?.map((p: any) => p.id) || [])
  complementaryProductIds?: number[];

  constructor(
    partial: Partial<Omit<ProductEntity, 'category'>> & {
      category?: Partial<CategoryEntity> | null;
    },
  ) {
    Object.assign(this, partial);
    if (this.category && !(this.category instanceof CategoryEntity)) {
      this.category = new CategoryEntity(this.category as Partial<CategoryEntity>);
    }
  }
}
