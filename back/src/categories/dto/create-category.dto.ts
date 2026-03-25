import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Electronics', description: 'Category name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'https://example.com/image.jpg',
    description: 'Category image URL',
    required: false,
  })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({
    example: 'Smartphone',
    description: 'Category icon name from lucide-react',
    required: false,
  })
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiProperty({ example: 0, description: 'Display order (higher is lower)', required: false })
  @IsInt()
  @IsOptional()
  order?: number;

  @ApiProperty({ example: true, description: 'Is category active', required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ example: false, description: 'Is category popular/featured', required: false })
  @IsBoolean()
  @IsOptional()
  isPopular?: boolean;
}
