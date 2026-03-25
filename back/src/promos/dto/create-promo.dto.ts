import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsNumber, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreatePromoDto {
  @ApiProperty({ example: 'Summer Sale' })
  @IsString()
  title: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'https://example.com/banner.jpg' })
  @IsUrl()
  image: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  link?: string;

  @ApiProperty({ required: false, example: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' })
  @IsString()
  @IsOptional()
  gradient?: string;

  @ApiProperty({ required: false, example: 'Хит продаж' })
  @IsString()
  @IsOptional()
  badge?: string;

  @ApiProperty({ required: false, example: 80, description: 'X position percentage' })
  @IsNumber()
  @IsOptional()
  imagePositionX?: number;

  @ApiProperty({ required: false, example: 50, description: 'Y position percentage' })
  @IsNumber()
  @IsOptional()
  imagePositionY?: number;

  @ApiProperty({ required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  endDate?: string;
}
