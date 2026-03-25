import { ApiProperty } from '@nestjs/swagger';
import { AddonGroup, AddonOption, AddonType, PriceType, AddonDisplayType } from '@prisma/client';
import { Type } from 'class-transformer';

import { CategoryEntity } from '../../categories/entities/category.entity';
import { ProductEntity } from '../../products/entities/product.entity';

export class AddonOptionEntity implements AddonOption {
  @ApiProperty()
  id: number;

  @ApiProperty()
  groupId: number;

  @ApiProperty()
  title: string;

  @ApiProperty({ required: false, nullable: true })
  description: string | null;

  @ApiProperty({ enum: PriceType })
  priceType: PriceType;

  @ApiProperty({ type: Number })
  @Type(() => Number)
  priceValue: any; // using any to bypass Prisma Decimal strict structural type matching when forcing JS primitive Numbers in response

  @ApiProperty()
  isDefault: boolean;

  @ApiProperty()
  isRecommended: boolean;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  order: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  constructor(partial: Partial<AddonOptionEntity>) {
    Object.assign(this, partial);
    if (this.priceValue !== undefined && this.priceValue !== null) {
      this.priceValue = Number(this.priceValue);
    }
  }
}

export class AddonGroupEntity implements AddonGroup {
  @ApiProperty()
  id: number;

  @ApiProperty()
  title: string;

  @ApiProperty({ enum: AddonType })
  type: AddonType;

  @ApiProperty({ enum: AddonDisplayType })
  displayType: AddonDisplayType;

  @ApiProperty()
  isRequired: boolean;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  order: number;

  @ApiProperty({ type: [AddonOptionEntity], required: false })
  @Type(() => AddonOptionEntity)
  options?: AddonOptionEntity[];

  @ApiProperty({ type: [CategoryEntity], required: false })
  @Type(() => CategoryEntity)
  categories?: CategoryEntity[];

  @ApiProperty({ type: [ProductEntity], required: false })
  @Type(() => ProductEntity)
  products?: ProductEntity[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ type: [Number] })
  get categoryIds(): number[] {
    return this.categories?.map((c) => c.id) || [];
  }

  @ApiProperty({ type: [Number] })
  get productIds(): number[] {
    return this.products?.map((p) => p.id) || [];
  }

  constructor(partial: Partial<AddonGroupEntity>) {
    Object.assign(this, partial);
    if (partial.options) {
      this.options = partial.options.map((option) => new AddonOptionEntity(option));
    }
    if (partial.categories) {
      this.categories = partial.categories.map((cat) => new CategoryEntity(cat));
    }
  }
}
