import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ArrayMinSize, IsInt, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class CompareProductsDto {
    @ApiProperty({ type: [Number], example: [1, 2, 3], description: 'Product IDs to compare (2–4)' })
    @IsArray()
    @ArrayMinSize(2)
    @IsInt({ each: true })
    @IsPositive({ each: true })
    @Type(() => Number)
    productIds: number[];
}

// ── Response shapes (no class-validator needed, just docs) ──────────────────

export class CompareProductSummaryDto {
    @ApiProperty() id: number;
    @ApiProperty() title: string;
    @ApiProperty() image: string;
    @ApiProperty() price: number;
    @ApiProperty({ nullable: true }) oldPrice: number | null;
    @ApiProperty() productCode: string;
    @ApiProperty() inStock: boolean;
    @ApiProperty() rating: number;
    @ApiProperty() category: { id: number; name: string; slug: string | null };
}

export class CompareRowDto {
    @ApiProperty() key: string;
    @ApiProperty() label: string;
    /** Formatted value per product position; null = no value ("—") */
    @ApiProperty({ type: [String], nullable: true }) values: (string | null)[];
    @ApiProperty() isDiff: boolean;
}

export class CompareResponseDto {
    @ApiProperty({ type: [CompareProductSummaryDto] }) products: CompareProductSummaryDto[];
    @ApiProperty({ type: [CompareRowDto] })             rows: CompareRowDto[];
    @ApiProperty()                                       crossCategory: boolean;
    @ApiProperty({ type: [String] })                    categoryNames: string[];
    @ApiProperty()                                       diffCount: number;
}

export class SpecsConfigResponseDto {
    @ApiProperty() specs: Record<string, {
        label: string;
        aliases?: string[];
        group?: string;
        order?: number;
    }>;
}
