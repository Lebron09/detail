'use client';

import { ArrowRight } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { getProducts } from '@/lib/api/products';
import { type Product } from '@/types';

const QuickViewModal = dynamic(() => import('@/components/catalog/QuickViewModal').then(mod => mod.QuickViewModal), {
    ssr: false,
    loading: () => null
});

export const RecommendedSection: React.FC = () => {
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                // Just fetch some products for recommendations
                const response = await getProducts({ limit: 4 });
                setRecommendedProducts(response.data);
            } catch (error) {
                console.error('Failed to fetch recommended products', error);
            }
        };
        fetchProducts();
    }, []);

    if (recommendedProducts.length === 0) return null;

    return (
        <section className="py-12 lg:py-16 bg-black overflow-hidden">
            <div className="container">
                <div className="flex justify-between items-end mb-16">
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                            <span className="text-primary font-bold tracking-widest uppercase text-xs">Советуем обратить внимание</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-white font-heading tracking-tight m-0 leading-tight">
                            Наши услуги
                        </h2>
                    </div>
                    <Link
                        href="/catalog"
                        className="hidden md:flex items-center gap-2 text-sm font-bold text-white hover:text-primary transition-all pb-1 group"
                    >
                        Смотреть все
                        <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-8">
                    {recommendedProducts.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            onQuickView={setQuickViewProduct}
                        />
                    ))}
                </div>

                <div className="mt-12 text-center md:hidden">
                    <Link href="/catalog" className="inline-flex items-center gap-2 text-sm font-bold text-primary group">
                        Смотреть все <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>
            </div>

            <QuickViewModal
                product={quickViewProduct}
                isOpen={!!quickViewProduct}
                onClose={() => setQuickViewProduct(null)}
            />
        </section>
    );
};
