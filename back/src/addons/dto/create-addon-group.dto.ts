import { ApiProperty } from '@nestjs/swagger';
import { AddonType, PriceType, AddonDisplayType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class CreateAddonOptionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: PriceType, default: PriceType.FIXED })
  @IsEnum(PriceType)
  @IsOptional()
  priceType?: PriceType;

  @ApiProperty({ default: 0 })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  priceValue?: number;

  @ApiProperty({ default: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @ApiProperty({ default: false })
  @IsBoolean()
  @IsOptional()
  isRecommended?: boolean;

  @ApiProperty({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ default: 0 })
  @IsInt()
  @Type(() => Number)
  @IsOptional()
  order?: number;
}

export class CreateAddonGroupDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ enum: AddonType, default: AddonType.SINGLE_CHOICE })
  @IsEnum(AddonType)
  @IsOptional()
  type?: AddonType;

  @ApiProperty({ enum: AddonDisplayType, default: AddonDisplayType.ACCORDION })
  @IsEnum(AddonDisplayType)
  @IsOptional()
  displayType?: AddonDisplayType;

  @ApiProperty({ default: false })
  @IsBoolean()
  @IsOptional()
  isRequired?: boolean;

  @ApiProperty({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ default: 0 })
  @IsInt()
  @Type(() => Number)
  @IsOptional()
  order?: number;

  @ApiProperty({ type: [Number], required: false })
  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  categoryIds?: number[];

  @ApiProperty({ type: [Number], required: false })
  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  productIds?: number[];

  @ApiProperty({ type: [CreateAddonOptionDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAddonOptionDto)
  @IsOptional()
  options?: CreateAddonOptionDto[];
}
