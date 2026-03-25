'use client';

import { useState, useMemo, useCallback } from 'react';
import { products as allProducts } from '@/data/products';
import { type Product } from '@/types';

export interface FilterState {
    categories: string[];
    brands: string[];
    priceMin: number | null;
    priceMax: number | null;
    inStockOnly: boolean;
    onSaleOnly: boolean;
    isHit: boolean;
    isNew: boolean;
    minRating: number | null;
    searchQuery: string;
    sortBy: 'popularity' | 'price-asc' | 'price-desc' | 'rating' | 'newest';
}

const initialFilterState: FilterState = {
    categories: [],
    brands: [],
    priceMin: null,
    priceMax: null,
    inStockOnly: false,
    onSaleOnly: false,
    isHit: false,
    isNew: false,
    minRating: null,
    searchQuery: '',
    sortBy: 'popularity',
};

interface UseProductsResult {
    products: Product[];
    filteredProducts: Product[];
    filters: FilterState;
    setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
    toggleCategory: (category: string) => void;
    toggleBrand: (brand: string) => void;
    resetFilters: () => void;
    totalCount: number;
    filteredCount: number;
    isFiltered: boolean;
}


export function useProducts(): UseProductsResult {
    const [filters, setFilters] = useState<FilterState>(initialFilterState);

    const setFilter = useCallback(<K extends keyof FilterState>(key: K, value: FilterState[K]) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    }, []);

    const toggleCategory = useCallback((category: string) => {
        setFilters(prev => ({
            ...prev,
            categories: prev.categories.includes(category)
                ? prev.categories.filter(c => c !== category)
                : [...prev.categories, category],
        }));
    }, []);

    const toggleBrand = useCallback((brand: string) => {
        setFilters(prev => ({
            ...prev,
            brands: prev.brands.includes(brand)
                ? prev.brands.filter(b => b !== brand)
                : [...prev.brands, brand],
        }));
    }, []);

    const resetFilters = useCallback(() => {
        setFilters(initialFilterState);
    }, []);

    const filteredProducts = useMemo(() => {
        let result = [...allProducts];

        
        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            result = result.filter(p =>
                p.title.toLowerCase().includes(query) ||
                p.productCode.includes(query)
            );
        }

        
        if (filters.categories.length > 0) {
            result = result.filter(p => filters.categories.includes(p.category.name));
        }

        
        if (filters.brands.length > 0) {
            result = result.filter(p =>
                p.specs.brand && filters.brands.includes(p.specs.brand)
            );
        }

        
        if (filters.priceMin !== null) {
            const min = filters.priceMin;
            result = result.filter(p => p.price >= min);
        }
        if (filters.priceMax !== null) {
            const max = filters.priceMax;
            result = result.filter(p => p.price <= max);
        }

        
        if (filters.inStockOnly) {
            result = result.filter(p => p.inStock);
        }

        
        if (filters.onSaleOnly) {
            result = result.filter(p => p.discount && p.discount > 0);
        }

        
        if (filters.isHit) {
            result = result.filter(p => p.isHit);
        }

        
        if (filters.isNew) {
            result = result.filter(p => p.isNew);
        }

        
        if (filters.minRating !== null) {
            const minRating = filters.minRating;
            result = result.filter(p => p.rating >= minRating);
        }

        
        switch (filters.sortBy) {
            case 'price-asc':
                result.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                result.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                result.sort((a, b) => b.rating - a.rating);
                break;
            case 'newest':
                result.sort((a, b) => b.specs.year - a.specs.year);
                break;
            case 'popularity':
            default:
                result.sort((a, b) => b.reviewCount - a.reviewCount);
                break;
        }

        return result;
    }, [filters]);

    const isFiltered = useMemo(() => {
        return (
            filters.categories.length > 0 ||
            filters.brands.length > 0 ||
            filters.priceMin !== null ||
            filters.priceMax !== null ||
            filters.inStockOnly ||
            filters.onSaleOnly ||
            filters.isHit ||
            filters.isNew ||
            filters.minRating !== null ||
            filters.searchQuery !== ''
        );
    }, [filters]);

    return {
        products: allProducts,
        filteredProducts,
        filters,
        setFilter,
        toggleCategory,
        toggleBrand,
        resetFilters,
        totalCount: allProducts.length,
        filteredCount: filteredProducts.length,
        isFiltered,
    };
}
