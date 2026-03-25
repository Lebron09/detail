'use client';

import Cookies from 'js-cookie';
import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { type Product } from '@/types';

interface RecommendationContextType {
    recentViews: number[];
    favoriteCategories: string[];
    trackProductView: (product: Product) => void;
}

const RecommendationContext = createContext<RecommendationContextType | undefined>(undefined);


function getInitialViews(): number[] {
    if (typeof window === 'undefined') return [];
    try {
        const views = Cookies.get('th_recent_views');
        if (views) return JSON.parse(views);
    } catch (e) {
        console.error('Failed to parse recent views cookie', e);
    }
    return [];
}

function getInitialCategories(): string[] {
    if (typeof window === 'undefined') return [];
    try {
        const categories = Cookies.get('th_fav_categories');
        if (categories) return JSON.parse(categories);
    } catch (e) {
        console.error('Failed to parse categories cookie', e);
    }
    return [];
}

export function RecommendationProvider({ children }: { children: React.ReactNode }) {

    const [recentViews, setRecentViews] = useState<number[]>(getInitialViews);
    const [favoriteCategories, setFavoriteCategories] = useState<string[]>(getInitialCategories);

    const trackProductView = useCallback((product: Product) => {

        setRecentViews(prev => {
            const newViews = [product.id, ...prev.filter(id => id !== product.id)].slice(0, 12);
            Cookies.set('th_recent_views', JSON.stringify(newViews), { expires: 30 });
            return newViews;
        });


        setFavoriteCategories(prev => {
            const newCats = [product.category.name, ...prev.filter(c => c !== product.category.name)].slice(0, 5);
            Cookies.set('th_fav_categories', JSON.stringify(newCats), { expires: 30 });
            return newCats;
        });
    }, []);

    const value = useMemo(() => ({ recentViews, favoriteCategories, trackProductView }), [recentViews, favoriteCategories, trackProductView]);

    return (
        <RecommendationContext.Provider value={value}>
            {children}
        </RecommendationContext.Provider>
    );
}

export const useRecommendations = () => {
    const context = useContext(RecommendationContext);
    if (!context) throw new Error('useRecommendations must be used within RecommendationProvider');
    return context;
};
