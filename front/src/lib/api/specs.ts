import { apiClient } from './client';

// ── Response types (mirrors backend DTOs) ────────────────────────────────────

export interface SpecMetaEntry {
    label: string;
    aliases?: string[];
    group?: string;
    order?: number;
}

export interface SpecsConfigResponse {
    specs: Record<string, SpecMetaEntry>;
}

export interface CompareProductSummary {
    id: number;
    title: string;
    image: string;
    price: number;
    oldPrice: number | null;
    productCode: string;
    inStock: boolean;
    rating: number;
    category: { id: number; name: string; slug: string | null };
}

export interface CompareRow {
    key: string;
    label: string;
    /** Formatted string value per product position; null = "—" */
    values: (string | null)[];
    isDiff: boolean;
}

export interface CompareResult {
    products: CompareProductSummary[];
    rows: CompareRow[];
    crossCategory: boolean;
    categoryNames: string[];
    diffCount: number;
}

// ── API calls ─────────────────────────────────────────────────────────────────

/** Fetch spec metadata: labels, aliases, groups, display order. */
export async function getSpecsConfig(): Promise<SpecsConfigResponse> {
    return apiClient.get<SpecsConfigResponse>('/specs/config', {
        next: { revalidate: 3600 },
    });
}

/**
 * Server-side comparison: normalizes aliases, filters by category groups,
 * computes diffs, returns sorted rows ready for rendering.
 */
export async function compareProducts(productIds: number[]): Promise<CompareResult> {
    return apiClient.post<CompareResult>('/specs/compare', { productIds }, {
        cache: 'no-store',
    });
}
