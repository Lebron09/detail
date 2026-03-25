import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, ValidateNested } from 'class-validator';

import { CreateAddonGroupDto, CreateAddonOptionDto } from './create-addon-group.dto';

export class UpdateAddonOptionDto extends PartialType(CreateAddonOptionDto) {
  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  id?: number;
}

export class UpdateAddonGroupDto extends PartialType(OmitType(CreateAddonGroupDto, ['options'] as const)) {
  @ApiProperty({ type: [UpdateAddonOptionDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateAddonOptionDto)
  @IsOptional()
  options?: UpdateAddonOptionDto[];
}
