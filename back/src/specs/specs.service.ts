import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SPEC_CONFIG, SpecGroup } from './specs.config';
import {
    CompareProductSummaryDto,
    CompareResponseDto,
    CompareRowDto,
    SpecsConfigResponseDto,
} from './dto/compare.dto';

@Injectable()
export class SpecsService {
    private readonly keyLookup: Map<string, string[]>;
    private readonly specOrder: string[];

    constructor(private readonly prisma: PrismaService) {
        this.keyLookup = new Map();
        for (const [canonicalKey, meta] of Object.entries(SPEC_CONFIG)) {
            const group = [canonicalKey, ...(meta.aliases ?? [])];
            for (const alias of group) {
                this.keyLookup.set(alias, group);
            }
        }

        this.specOrder = Object.entries(SPEC_CONFIG)
            .filter(([, v]) => v.order != null)
            .sort((a, b) => (a[1].order ?? 999) - (b[1].order ?? 999))
            .map(([k]) => k);
    }


    getConfig(): SpecsConfigResponseDto {
        return { specs: SPEC_CONFIG };
    }

    async compare(productIds: number[]): Promise<CompareResponseDto> {
        const products = await this.fetchProductsOrdered(productIds);

        const unionGroups = new Set<SpecGroup>(['universal']);
        products.forEach(p => {
            this.detectSpecGroups(p.specs as Record<string, unknown>)
                .forEach(g => unionGroups.add(g));
        });

        const allowed = this.getAllowedSpecKeys(unionGroups);

        const keySet = new Set<string>();
        products.forEach(p => {
            const specs = p.specs as Record<string, unknown> | null;
            if (!specs || typeof specs !== 'object') return;
            Object.keys(specs).forEach(rawKey => {
                const canonical = this.normalizeSpecKey(rawKey);
                if (!allowed.has(canonical)) return;
                const vals = products.map(prod =>
                    this.getSpecValue(prod.specs as Record<string, unknown>, canonical),
                );
                if (vals.some(v => v !== undefined && v !== null && v !== '')) {
                    keySet.add(canonical);
                }
            });
        });

        const sortedKeys = this.sortSpecKeys(Array.from(keySet));
        const rows: CompareRowDto[] = sortedKeys.map(key => {
            const values = products.map(p =>
                this.formatSpecValue(this.getSpecValue(p.specs as Record<string, unknown>, key)),
            );
            const isDiff = values.some(v => v !== values[0]);
            return { key, label: this.getSpecLabel(key), values, isDiff };
        });

        const categoryIds = new Set(products.map(p => p.categoryId));
        const categoryNames = [...new Set(products.map(p => (p as any).category?.name ?? ''))].filter(Boolean) as string[];

        return {
            products: products.map(p => this.toProductSummary(p)),
            rows,
            crossCategory: categoryIds.size > 1,
            categoryNames,
            diffCount: rows.filter(r => r.isDiff).length,
        };
    }


    private normalizeSpecKey(key: string): string {
        const group = this.keyLookup.get(key);
        return group ? group[0] : key;
    }

    private getSpecValue(
        specs: Record<string, unknown> | null | undefined,
        key: string,
    ): unknown {
        if (!specs || typeof specs !== 'object' || Array.isArray(specs)) return undefined;
        const keysToTry = this.keyLookup.get(key) ?? [key];
        for (const k of keysToTry) {
            const val = specs[k];
            if (val !== undefined && val !== null && val !== '') return val;
        }
        const keyLower = key.toLowerCase();
        const found = Object.keys(specs).find(k => k.toLowerCase() === keyLower);
        return found ? specs[found] : undefined;
    }

    private formatSpecValue(value: unknown): string | null {
        if (value === undefined || value === null || value === '') return null;
        if (typeof value === 'boolean') return value ? 'Да' : 'Нет';
        return String(value);
    }

    private getSpecLabel(key: string): string {
        const canonical = this.normalizeSpecKey(key);
        return SPEC_CONFIG[canonical]?.label ?? canonical;
    }

    private detectSpecGroups(specs: Record<string, unknown> | null | undefined): Set<SpecGroup> {
        const groups = new Set<SpecGroup>(['universal']);
        if (!specs || typeof specs !== 'object' || Array.isArray(specs)) return groups;
        for (const rawKey of Object.keys(specs)) {
            const canonical = this.normalizeSpecKey(rawKey);
            const g = SPEC_CONFIG[canonical]?.group;
            if (g) groups.add(g);
        }
        return groups;
    }

    private getAllowedSpecKeys(groups: Set<SpecGroup>): Set<string> {
        const allowed = new Set<string>();
        for (const [key, meta] of Object.entries(SPEC_CONFIG)) {
            const g = meta.group ?? 'universal';
            if (groups.has(g)) allowed.add(key);
        }
        return allowed;
    }

    private sortSpecKeys(keys: string[]): string[] {
        const orderIndex = new Map(this.specOrder.map((k, i) => [k, i]));
        return [...keys].sort((a, b) => {
            const ia = orderIndex.get(a) ?? Infinity;
            const ib = orderIndex.get(b) ?? Infinity;
            return ia - ib;
        });
    }

    private toProductSummary(product: any): CompareProductSummaryDto {
        return {
            id: product.id,
            title: product.title,
            image: product.image,
            price: Number(product.price),
            oldPrice: product.oldPrice != null ? Number(product.oldPrice) : null,
            productCode: product.productCode,
            inStock: product.inStock,
            rating: Number(product.rating),
            category: {
                id: product.category?.id ?? product.categoryId,
                name: product.category?.name ?? '',
                slug: product.category?.slug ?? null,
            },
        };
    }

    /** Fetch products in the exact order of productIds */
    private async fetchProductsOrdered(productIds: number[]) {
        const rows = await this.prisma.product.findMany({
            where: { id: { in: productIds } },
            include: { category: true },
        });

        // Preserve caller's ordering; throw if any id is missing
        const byId = new Map(rows.map(p => [p.id, p]));
        return productIds.map(id => {
            const p = byId.get(id);
            if (!p) throw new NotFoundException(`Product ${id} not found`);
            return p;
        });
    }
}
