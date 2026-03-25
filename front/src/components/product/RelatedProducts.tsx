'use client';

import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { QuickViewModal } from '@/components/catalog/QuickViewModal';
import { getProducts } from '@/lib/api/products';
import { type Product } from '@/types';

export const RelatedProducts: React.FC<{ currentProductId: number; categoryId?: number }> = ({ currentProductId, categoryId }) => {
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchRelated = async () => {
            try {
                // Fetch products (ideally by category, but API getProducts currently filters by category name or string)
                // For now, fetch a generic list or the category if backend supports category ID filtering
                const res = await getProducts({ limit: 12 });

                // Filter out current product and filter by category if provided
                const filtered = res.data
                    .filter(p => p.id !== currentProductId && (!categoryId || p.category.id === categoryId))
                    .slice(0, 4);

                // Fallback: If no products in the exact category, just show some random ones
                if (filtered.length === 0) {
                    const fallback = res.data.filter(p => p.id !== currentProductId).slice(0, 4);
                    setRelatedProducts(fallback);
                } else {
                    setRelatedProducts(filtered);
                }
            } catch (error) {
                console.error('Failed to fetch related products:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchRelated();
    }, [currentProductId, categoryId]);

    if (isLoading) {
        return (
            <section className="py-12 animate-pulse">
                <div className="flex justify-between items-center mb-8">
                    <div className="h-8 bg-zinc-800 rounded w-64"></div>
                    <div className="h-6 bg-zinc-800 rounded w-32"></div>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-80 bg-[#1a1a1a] rounded-3xl"></div>)}
                </div>
            </section>
        );
    }

    if (relatedProducts.length === 0) return null;

    return (
        <section className="py-12">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                    <Sparkles className="text-primary" size={28} />
                    <h2 className="text-2xl font-bold text-white font-sofia uppercase">Похожие товары</h2>
                </div>
                <Link href="/catalog" className="flex items-center gap-2 text-primary font-semibold hover:gap-4 transition-all">
                    Смотреть все
                    <ArrowRight size={18} />
                </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
                {relatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
                ))}
            </div>

            <QuickViewModal product={quickViewProduct} isOpen={!!quickViewProduct} onClose={() => setQuickViewProduct(null)} />
        </section>
    );
};
