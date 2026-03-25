import { apiClient } from './client';

export interface WarrantyItem {
    id: number;
    groupId: number;
    title: string;
    description: string | null;
    priceText: string | null;
    isPopular: boolean;
    isActive: boolean;
    order: number;
}

export interface WarrantyGroup {
    id: number;
    title: string;
    isActive: boolean;
    order: number;
    items: WarrantyItem[];
}

export const getWarranties = async (): Promise<WarrantyGroup[]> => {
    try {
        return await apiClient.get<WarrantyGroup[]>('/warranties');
    } catch (error) {
        console.error('Failed to fetch warranties:', error);
        return [];
    }
};
