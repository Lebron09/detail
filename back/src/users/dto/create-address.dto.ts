import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAddressDto {
  @ApiProperty({ example: 'New York', description: 'City name' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 'Broadway', description: 'Street name' })
  @IsString()
  @IsNotEmpty()
  street: string;

  @ApiProperty({ example: '123', description: 'Building number/name' })
  @IsString()
  @IsNotEmpty()
  building: string;

  @ApiProperty({ example: '4B', description: 'Apartment number', required: false })
  @IsString()
  @IsOptional()
  apartment?: string;

  @ApiProperty({ default: false, description: 'Set as default address', required: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
