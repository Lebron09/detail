'use client';

import { motion } from 'framer-motion';
import { categories as staticCategories } from '@/data/categories';
import { ChevronRight, Tag, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { getProducts } from '@/lib/api/products';
import { type Product } from '@/types';

import { products as mockProducts } from '@/data/products';

interface MegaMenuProps {
    isOpen: boolean;
    onClose: () => void;
    rawCategories?: any[];
}

export const MegaMenu: React.FC<MegaMenuProps> = ({ isOpen, onClose, rawCategories = [] }) => {
    const displayCats = useMemo(() => {
        if (!rawCategories || rawCategories.length === 0) return staticCategories;

        return rawCategories.map(dbCat => {
            const staticCat = staticCategories.find(sc => sc.id === dbCat.slug || sc.label === dbCat.name);
            const IconComponent = dbCat.icon ? require('lucide-react')[dbCat.icon] : null;
            return {
                ...dbCat,
                id: dbCat.slug,
                label: dbCat.name,
                href: `/catalog/${dbCat.slug}`,
                icon: IconComponent || staticCat?.icon || Tag,
            };
        });
    }, [rawCategories]);

    const [activeCategory, setActiveCategory] = useState<any>(null);

    // Products cache: slug → product list
    const cache = useRef<Record<string, { products: Product[] }>>({});
    const [productsData, setProductsData] = useState<{ products: Product[] } | null>(null);
    const [productsLoading, setProductsLoading] = useState(false);
    const abortRef = useRef<AbortController | null>(null);

    const loadProducts = async (slug: string) => {
        if (!slug) return;

        if (cache.current[slug]) {
            setProductsData(cache.current[slug]);
            return;
        }

        abortRef.current?.abort();
        abortRef.current = new AbortController();
        setProductsLoading(true);

        try {
            // For mock data, slug might not exactly match category names, so let's fetch without strict category filter
            // or pass search param if slug is not found directly
            let result = await getProducts({ category: slug, limit: 12 }).catch(() => null);
            
            let dataProducts = result?.data || [];

            if (dataProducts.length === 0) {
                // fallback to local mock products
                const filtered = mockProducts.filter(p => p.category?.slug === slug || p.category?.name === activeCategory?.label);
                if (filtered.length > 0) {
                    dataProducts = filtered.slice(0, 12);
                } else {
                    dataProducts = mockProducts.slice(0, 6);
                }
            }

            const data = { products: dataProducts };
            cache.current[slug] = data;
            setProductsData(data);
        } catch (err) {
            console.error('[MegaMenu] Failed to load products for', slug, err);
            // Fallback completely to mock products on error
            setProductsData({ products: mockProducts.slice(0, 6) });
        } finally {
            setProductsLoading(false);
        }
    };

    useEffect(() => {
        if (activeCategory?.id) loadProducts(activeCategory.id);
    }, [activeCategory?.id]);

    useEffect(() => {
        if (isOpen && displayCats.length > 0) {
            setActiveCategory(displayCats[0]);
            setProductsData(null);
        }
    }, [isOpen, displayCats]);

    if (!isOpen) return null;

    const topProducts = productsData?.products || [];

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-full left-0 w-full bg-[#0a0a0a] border-t border-zinc-800 shadow-[0_40px_60px_-15px_rgba(0,0,0,0.65)] z-[90] h-[400px] overflow-hidden"
            onMouseLeave={onClose}
        >
            <div className="container h-full flex">

                {/* ── Левая колонка: категории ── */}
                <div className="w-[270px] border-r border-zinc-800 h-full py-3 bg-black/40 overflow-y-auto flex-shrink-0">
                    {displayCats.map((category) => {
                        const isActive = activeCategory?.id === category.id;
                        return (
                            <Link
                                key={category.id}
                                href={category.href}
                                onClick={onClose}
                                onMouseEnter={() => setActiveCategory(category)}
                                className={`w-full flex items-center justify-between px-5 py-2.5 text-left transition-all duration-150 ${
                                    isActive
                                        ? 'bg-[#111111] text-primary shadow-sm border-l-2 border-primary -ml-px'
                                        : 'text-gray-400 hover:text-primary hover:bg-[#0a0a0a]/5'
                                }`}
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <category.icon
                                        size={18}
                                        className={`flex-shrink-0 ${isActive
                                            ? category.isPopular ? 'text-rose-400' : 'text-primary'
                                            : category.isPopular ? 'text-rose-400/80' : 'text-gray-500'
                                        }`}
                                    />
                                    <span className={`text-[13px] truncate ${isActive ? 'font-bold' : ''} ${category.isPopular ? 'font-semibold' : ''}`}>
                                        {category.label}
                                    </span>
                                    {category.isPopular && (
                                        <span className="flex-shrink-0 h-1.5 w-1.5 rounded-full bg-primary" />
                                    )}
                                </div>
                                {isActive && <ChevronRight size={14} className="flex-shrink-0 text-primary" />}
                            </Link>
                        );
                    })}
                </div>

                {/* ── Правая зона: бренды ── */}
                <div className="flex-1 flex flex-col p-8 gap-6 bg-[#0a0a0a] overflow-hidden">
                    {/* Заголовок */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="w-1 h-5 bg-primary rounded-full" />
                            <h3 className="font-heading font-bold text-base text-white">
                                {activeCategory?.label || 'Категория'}
                            </h3>
                            {activeCategory?.productCount > 0 && (
                                <span className="text-xs text-gray-500 font-normal ml-1">
                                    {activeCategory.productCount} товаров
                                </span>
                            )}
                        </div>
                        {activeCategory?.href && (
                            <Link
                                href={activeCategory.href}
                                onClick={onClose}
                                className="flex items-center gap-1 text-xs text-primary font-semibold hover:underline"
                            >
                                Все товары <ArrowRight size={12} />
                            </Link>
                        )}
                    </div>

                    {/* Услуги */}
                    {productsLoading ? (
                        <div className="flex items-center gap-2 text-gray-500 text-sm">
                            <Loader2 size={16} className="animate-spin" />
                            <span>Загружаем услуги...</span>
                        </div>
                    ) : topProducts.length > 0 ? (
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 content-start">
                            {topProducts.map((product) => (
                                <Link
                                    key={product.id}
                                    href={`/catalog/${product.id}`}
                                    onClick={onClose}
                                    className="flex flex-col group py-2 px-3 rounded-xl hover:bg-[#111111] border border-transparent hover:border-zinc-800 transition-colors"
                                >
                                    <span className="text-[13px] font-medium text-gray-300 group-hover:text-white transition-colors line-clamp-2 leading-snug">
                                        {product.title}
                                    </span>
                                    <span className="text-[11px] font-bold text-primary mt-1">
                                        {product.price.toLocaleString('ru-RU')} BYN
                                    </span>
                                </Link>
                            ))}
                        </div>
                    ) : !productsLoading && activeCategory ? (
                        <p className="text-sm text-gray-500">Перейти в&nbsp;
                            <Link href={activeCategory.href} onClick={onClose} className="text-primary font-semibold hover:underline">
                                {activeCategory.label}
                            </Link>
                        </p>
                    ) : null}
                </div>
            </div>
        </motion.div>
    );
};
