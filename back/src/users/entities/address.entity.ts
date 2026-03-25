import { ApiProperty } from '@nestjs/swagger';
import { Address } from '@prisma/client';

export class AddressEntity implements Address {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'New York' })
  city: string;

  @ApiProperty({ example: 'Fifth Avenue' })
  street: string;

  @ApiProperty({ example: '10' })
  building: string;

  @ApiProperty({ example: '5B', nullable: true, required: false })
  apartment: string | null;

  @ApiProperty({ example: true, default: false })
  isDefault: boolean;

  @ApiProperty({ example: 1 })
  userId: number;
}
