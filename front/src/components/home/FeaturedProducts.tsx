'use client';

import { ArrowRight } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { type Product } from '@/types';
import { getFeaturedProducts } from '@/lib/api/products';

const QuickViewModal = dynamic(() => import('@/components/catalog/QuickViewModal').then(mod => mod.QuickViewModal), {
    ssr: false,
    loading: () => null
});

export const FeaturedProducts: React.FC = () => {
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await getFeaturedProducts();
                setFeaturedProducts(data);
            } catch (error) {
                console.error('Failed to fetch featured products', error);
            }
        };
        fetchProducts();
    }, []);

    const handleQuickView = (product: Product) => {
        setQuickViewProduct(product);
    };

    const handleCloseQuickView = () => {
        setQuickViewProduct(null);
    };

    if (featuredProducts.length === 0) return null;

    return (
        <section className="py-12 lg:py-16 relative overflow-hidden">
            { }
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

            <div className="container relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <span className="flex h-3 w-3 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
                            </span>
                            <span className="text-primary font-bold tracking-[0.2em] uppercase text-xs">Частый выбор</span>
                        </div>
                        <h2 className="text-4xl md:text-6xl font-black text-white font-heading tracking-tighter m-0 leading-[0.9]">
                            Популярные услуги
                        </h2>
                    </div>
                    <Link
                        href="/catalog?filter=hit"
                        className="group flex items-center gap-3 text-sm font-bold text-white hover:text-primary transition-all pb-2 border-b-2 border-transparent hover:border-primary"
                    >
                        Смотреть все
                        <div className="w-8 h-8 rounded-full bg-[#1a1a1a] text-gray-200 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300 ring-1 ring-zinc-700 group-hover:ring-primary/50">
                            <ArrowRight size={16} />
                        </div>
                    </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-8">
                    {featuredProducts.map((product, index) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            onQuickView={handleQuickView}
                            priority={index < 2}
                        />
                    ))}
                </div>
            </div>

            <QuickViewModal
                product={quickViewProduct}
                isOpen={!!quickViewProduct}
                onClose={handleCloseQuickView}
            />
        </section>
    );
};
