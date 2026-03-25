import { apiClient } from './client';
import { env } from '../env';

export interface Settings {
    siteTitle?: string;
    siteDescription?: string;
    contactEmail?: string;
    contactPhone?: string;
    contactAddress?: string;
    instagramUrl?: string;
    youtubeUrl?: string;
    tiktokUrl?: string;
    heroTitle?: string;
    heroSubtitle?: string;
    primaryColor?: string;
    catalogBannerTitle?: string;
    catalogBannerSubtitle?: string;
    catalogBannerTag?: string;
    catalogBannerEndDate?: string;
    catalogBannerIsVisible?: string;
    [key: string]: string | undefined;
}

/** @deprecated Use Settings */
export type SiteSettings = Settings;

export interface Promo {
    id: number;
    title: string;
    description: string;
    image: string;
    link: string;
    gradient?: string;
    badge?: string;
    imagePositionX?: number;
    imagePositionY?: number;
    isActive: boolean;
    startDate: string;
    endDate: string;
}

export const getSettings = async (): Promise<Settings> => {
    if (env.useMockData) {
        return {};
    }
    try {
        return await apiClient.get<Settings>('/settings', { next: { revalidate: 3600 } });
    } catch {
        return {};
    }
};

export const getPromos = async (): Promise<Promo[]> => {
    if (env.useMockData) {
        return [];
    }
    try {
        const data = await apiClient.get<Promo[]>('/promos', { next: { revalidate: 60 } });
        return data.filter((p) => p.isActive);
    } catch {
        return [];
    }
};
