import { apiClient } from './client';
import { env } from '../env';



export interface Category {
    id: number;
    name: string;
    slug: string;
    image?: string;
    icon?: string;
    order?: number;
    isActive?: boolean;
    isPopular?: boolean;
    productCount?: number;
    parentId?: number;
}


const mockCategories: Category[] = [
    { id: 1, name: 'МОЙКА (комплексы)', slug: 'moyka', productCount: 5, image: '/assets/12.png' },
    { id: 2, name: 'ДОП. УСЛУГИ МОЙКИ', slug: 'dop-uslugi', productCount: 9, image: '/assets/13.png' },
    { id: 3, name: 'ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА', slug: 'obrabotka', productCount: 14, image: '/assets/24.png' },
    { id: 4, name: 'ШИНОМОНТАЖ (легковые / минивэн)', slug: 'shinomontazh', productCount: 8, image: '/assets/11.png' },
];


export async function getCategories(): Promise<Category[]> {
    if (env.useMockData) {
        return mockCategories;
    }
    try {
        const categories = await apiClient.get<Category[]>('/categories', { next: { revalidate: 3600 } });
        return categories.filter(c => c.isActive !== false); // filter out inactive by default
    } catch (error) {
        console.warn('API request for categories failed, falling back to mock data:', error);
        return mockCategories;
    }
}


export async function getCategoryBySlug(slug: string): Promise<Category | null> {
    if (env.useMockData) {
        return mockCategories.find(c => c.slug === slug) ?? null;
    }

    try {
        return await apiClient.get<Category>(`/categories/${slug}`);
    } catch (error) {
        console.warn(`API request for category ${slug} failed, falling back to mock data:`, error);
        return mockCategories.find(c => c.slug === slug) ?? null;
    }
}
