import { ApiProperty } from '@nestjs/swagger';
import { Order, OrderItem, OrderStatus, Prisma } from '@prisma/client';
import { Transform } from 'class-transformer';

import { ProductEntity } from '../../products/entities/product.entity';
import { UserEntity } from '../../users/entities/user.entity';

export class OrderItemEntity implements OrderItem {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 1 })
  orderId: number;

  @ApiProperty({ example: 1 })
  productId: number;

  @ApiProperty({ type: () => ProductEntity })
  product: ProductEntity;

  @ApiProperty({ example: 2 })
  quantity: number;

  @ApiProperty({ example: 999.99, type: Number })
  @Transform(({ value }) => {
    if (value === null || value === undefined) return 0;
    return Number(value);
  })
  price: Prisma.Decimal;

  @ApiProperty({ required: false, nullable: true })
  addons: Prisma.JsonValue | null;

  constructor(partial: Partial<OrderItemEntity>) {
    Object.assign(this, partial);
  }
}

export class OrderEntity implements Order {
  @ApiProperty({
    example: 12345678,
    nullable: true,
    description: 'AmoCRM Lead ID created for this order. Null if not yet synced.',
  })
  amocrmId: number | null;
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 1, required: false, nullable: true })
  userId: number | null;

  @ApiProperty({ type: () => UserEntity, required: false, nullable: true })
  user?: UserEntity;

  @ApiProperty({ required: false, nullable: true })
  guestName: string | null;

  @ApiProperty({ required: false, nullable: true })
  guestPhone: string | null;

  @ApiProperty({ required: false, nullable: true })
  guestEmail: string | null;

  @ApiProperty({ enum: OrderStatus, example: OrderStatus.PENDING })
  status: OrderStatus;

  @ApiProperty({ example: 1999.98, type: Number })
  @Transform(({ value }) => {
    if (value === null || value === undefined) return 0;
    return Number(value);
  })
  total: Prisma.Decimal;

  @ApiProperty({ type: [OrderItemEntity] })
  items: OrderItemEntity[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  constructor(partial: Partial<OrderEntity>) {
    Object.assign(this, partial);
  }
}
