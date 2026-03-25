import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
    CompareProductsDto,
    CompareResponseDto,
    SpecsConfigResponseDto,
} from './dto/compare.dto';
import { SpecsService } from './specs.service';

@ApiTags('specs')
@Controller('specs')
export class SpecsController {
    constructor(private readonly specsService: SpecsService) {}

    @Get('config')
    @ApiOperation({ summary: 'Get spec metadata (labels, aliases, groups, order)' })
    @ApiResponse({ status: 200, type: SpecsConfigResponseDto })
    getConfig(): SpecsConfigResponseDto {
        return this.specsService.getConfig();
    }


    @Post('compare')
    @HttpCode(200)
    @ApiOperation({ summary: 'Compare products by spec (server-side normalization)' })
    @ApiResponse({ status: 200, type: CompareResponseDto })
    compare(@Body() dto: CompareProductsDto): Promise<CompareResponseDto> {
        return this.specsService.compare(dto.productIds);
    }
}
