import { products as mockProducts } from '@/data/products';
import { type Product } from '@/types';
import { apiClient } from './client';
import { env } from '../env';



export interface GetProductsParams {
    [key: string]: string | number | boolean | undefined | Record<string, string | string[]>;
    category?: string;
    brand?: string;
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    search?: string;
    sortBy?: 'price' | 'rating' | 'newest' | 'popularity';
    sortOrder?: 'asc' | 'desc';
    page?: number;
    limit?: number;
    specs?: Record<string, string | string[]>;
    onSale?: boolean;
    isHit?: boolean;
    isNew?: boolean;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface FilterResponse {
    minPrice: number;
    maxPrice: number;
    brands: { name: string; count: number }[];
    specs: { key: string; label: string; values: string[] }[];
}


function buildQueryString(params: Record<string, unknown>): string {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            if (key === 'specs' && typeof value === 'object') {
                Object.entries(value as Record<string, string | string[]>).forEach(([specKey, specValue]) => {
                    // Use | as delimiter — commas appear inside spec values (e.g. "Литиевая, съёмная")
                    const serialized = Array.isArray(specValue) ? specValue.join('|') : String(specValue);
                    if (serialized) searchParams.append(`specs[${specKey}]`, serialized);
                });
            } else {
                searchParams.append(key, String(value));
            }
        }
    });
    const qs = searchParams.toString();
    return qs ? `?${qs}` : '';
}


function mockGetProducts(params: GetProductsParams): PaginatedResponse<Product> {
    let filtered = [...mockProducts];

    if (params.category) {
        const requestedCategory = params.category.toLowerCase();
        filtered = filtered.filter((p) =>
            p.category.slug?.toLowerCase() === requestedCategory ||
            p.category.name.toLowerCase() === requestedCategory
        );
    }
    if (params.brand) {
        filtered = filtered.filter(p => p.specs.brand === params.brand);
    }
    if (params.specs) {
        Object.entries(params.specs).forEach(([key, value]) => {
            filtered = filtered.filter(p => p.specs[key] == value);
        });
    }
    if (params.minPrice !== undefined) {
        const min = params.minPrice;
        filtered = filtered.filter(p => p.price >= min);
    }
    if (params.maxPrice !== undefined) {
        const max = params.maxPrice;
        filtered = filtered.filter(p => p.price <= max);
    }
    if (params.inStock) {
        filtered = filtered.filter(p => p.inStock);
    }
    if (params.search) {
        const query = params.search.toLowerCase();
        filtered = filtered.filter(p =>
            p.title.toLowerCase().includes(query) ||
            p.productCode.includes(query)
        );
    }


    const sortOrder = params.sortOrder === 'desc' ? -1 : 1;
    switch (params.sortBy) {
        case 'price':
            filtered.sort((a, b) => (a.price - b.price) * sortOrder);
            break;
        case 'rating':
            filtered.sort((a, b) => (b.rating - a.rating) * sortOrder);
            break;
        case 'newest':
            filtered.sort((a, b) => (b.specs.year - a.specs.year) * sortOrder);
            break;
        case 'popularity':
        default:
            filtered.sort((a, b) => (b.reviewCount - a.reviewCount) * sortOrder);
    }


    const page = params.page ?? 1;
    const limit = params.limit ?? 10;
    const start = (page - 1) * limit;
    const paginatedData = filtered.slice(start, start + limit);

    return {
        data: paginatedData,
        total: filtered.length,
        page,
        limit,
        totalPages: Math.ceil(filtered.length / limit),
    };
}


export async function getProducts(
    params: GetProductsParams = {}
): Promise<PaginatedResponse<Product>> {
    if (env.useMockData) {
        return mockGetProducts(params);
    }

    try {
        const queryString = buildQueryString(params);
        const raw = await apiClient.get<any>(`/products${queryString}`, {
            next: { revalidate: 60 }
        });
        // Normalize: backend wraps pagination in `meta`, frontend expects flat structure
        if (raw?.meta) {
            return {
                data: raw.data,
                total: raw.meta.total,
                page: raw.meta.page,
                limit: raw.meta.limit,
                totalPages: raw.meta.totalPages,
            } as PaginatedResponse<Product>;
        }
        return raw as PaginatedResponse<Product>;
    } catch (error) {
        console.warn('API request failed, falling back to mock data:', error);
        return mockGetProducts(params);
    }
}

export async function getProductFilters(category?: string): Promise<FilterResponse> {
    if (env.useMockData) {
        return { minPrice: 0, maxPrice: 10000, brands: [], specs: [] };
    }
    try {
        const query = category ? `?category=${category}` : '';
        return await apiClient.get<FilterResponse>(`/products/filters${query}`, {
            next: { revalidate: 60 }
        });
    } catch (error) {
        console.warn('API request for filters failed:', error);
        return { minPrice: 0, maxPrice: 10000, brands: [], specs: [] };
    }
}



export async function getProductById(id: number): Promise<Product | null> {
    if (env.useMockData) {
        const product = mockProducts.find(p => p.id === id);
        return product ?? null;
    }

    try {
        return await apiClient.get<Product>(`/products/${id}`, {
            next: { revalidate: 60 } // Align with page revalidation instead of no-store to prevent build crash
        });
    } catch (error) {
        if (env.useMockData) {
            console.warn(`API request for product ${id} failed, falling back to mock data:`, error);
            const product = mockProducts.find(p => p.id === id);
            return product ?? null;
        }
        console.error(`API request for product ${id} failed:`, error);
        return null;
    }
}


export async function searchProducts(query: string): Promise<Product[]> {
    if (!query.trim() || query.trim().length < 1) return [];
    try {
        const queryString = buildQueryString({ search: query, limit: 8 });
        const raw = await apiClient.get<any>(`/products${queryString}`, {
            cache: 'no-store',
            timeout: 3000,  // Fail fast — search must be instant
            retries: 0,     // No retries — show empty rather than hanging
        } as any);
        const data: Product[] = raw?.meta ? raw.data : (raw?.data ?? []);
        return data;
    } catch {
        return [];
    }
}


export async function getProductsByCategory(category: string): Promise<Product[]> {
    const result = await getProducts({ category, limit: 50 });
    return result.data;
}


export async function getFeaturedProducts(): Promise<Product[]> {
    if (env.useMockData) {
        return mockProducts.filter(p => p.isHit).slice(0, 4);
    }
    try {
        const result = await apiClient.get<PaginatedResponse<Product>>('/products?isHit=true&limit=4');
        return result.data;
    } catch (error) {
        if (env.useMockData) {
            console.warn('API request for featured products failed, falling back to mock data:', error);
            return mockProducts.filter(p => p.isHit).slice(0, 4);
        }
        console.error('API request for featured products failed:', error);
        return [];
    }
}


export async function getNewProducts(): Promise<Product[]> {
    if (env.useMockData) {
        return mockProducts.filter(p => p.isNew).slice(0, 4);
    }
    try {
        const result = await apiClient.get<PaginatedResponse<Product>>('/products?isNew=true&limit=4');
        return result.data;
    } catch (error) {
        if (env.useMockData) {
            console.warn('API request for new products failed, falling back to mock data:', error);
            return mockProducts.filter(p => p.isNew).slice(0, 4);
        }
        console.error('API request for new products failed:', error);
        return [];
    }
}


export async function getSaleProducts(): Promise<Product[]> {
    if (env.useMockData) {
        return mockProducts.filter(p => p.discount && p.discount > 0);
    }
    try {
        const result = await apiClient.get<PaginatedResponse<Product>>('/products?onSale=true');
        return result.data;
    } catch (error) {
        console.warn('API request for sale products failed, falling back to mock data:', error);
        return mockProducts.filter(p => p.discount && p.discount > 0);
    }
}

export async function getAddonsByContext(categoryId: number, productId: number): Promise<import('@/types').AddonGroup[]> {
    if (env.useMockData) return [];
    try {
        const result = await apiClient.get<import('@/types').AddonGroup[]>(`/addons?categoryId=${categoryId}&productId=${productId}`, {
            next: { revalidate: 0 }
        });
        return result;
    } catch (error) {
        console.warn(`API request for addons (category ${categoryId}, product ${productId}) failed:`, error);
        return [];
    }
}
