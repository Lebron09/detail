import { ApiProperty } from '@nestjs/swagger';
import { Category } from '@prisma/client';
import { Transform } from 'class-transformer';

import { generateSlug } from '../../common/utils/slug.util';

export class CategoryEntity implements Category {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Electronics' })
  name: string;

  @ApiProperty({ example: 'https://example.com/image.jpg', nullable: true, required: false })
  image: string | null;

  @ApiProperty({ example: 'Smartphone', nullable: true, required: false })
  icon: string | null;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: false })
  isPopular: boolean;

  @ApiProperty({ example: 'electronics' })
  @Transform(({ obj }) => generateSlug(obj.name))
  slug?: string;

  @ApiProperty({ example: 42, required: false })
  productCount?: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  constructor(partial: Partial<CategoryEntity>) {
    Object.assign(this, partial);
    if (this.name && !this.slug) {
      this.slug = generateSlug(this.name);
    }
  }
}
