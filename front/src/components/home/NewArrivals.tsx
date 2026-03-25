'use client';

import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { QuickViewModal } from '@/components/catalog/QuickViewModal';
import { getNewProducts } from '@/lib/api/products';
import { type Product } from '@/types';

export const NewArrivals: React.FC = () => {
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [newProducts, setNewProducts] = useState<Product[]>([]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await getNewProducts();
                setNewProducts(data);
            } catch (error) {
                console.error('Failed to fetch new products', error);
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

    if (newProducts.length === 0) return null;

    return (
        <section className="py-20 relative">
            <div className="container">
                {}
                <div className="relative rounded-[40px] md:rounded-[60px] p-8 md:p-12 overflow-hidden bg-[#0a0a0a]/60 backdrop-blur-2xl border border-white/60 shadow-[0_20px_40px_rgba(0,0,0,0.02)]">
                    {}
                    <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[80px] pointer-events-none mix-blend-multiply" />

                    <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 shadow-sm transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                                <Sparkles size={24} className="animate-pulse" />
                            </div>
                            <div>
                                <span className="text-purple-600 font-bold tracking-[0.2em] uppercase text-[10px] md:text-xs block mb-1">Свежее поступление</span>
                                <h2 className="text-3xl md:text-4xl font-black text-white font-heading uppercase m-0 tracking-tight">
                                    Новинки
                                </h2>
                            </div>
                        </div>

                        <Link
                            href="/catalog?filter=new"
                            className="flex items-center gap-2 text-sm font-bold text-purple-600 bg-purple-50 hover:bg-purple-100 px-6 py-3 rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-purple-100/50 hover:-translate-y-0.5"
                        >
                            Все новинки
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 relative z-10">
                        {newProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onQuickView={handleQuickView}
                            />
                        ))}
                    </div>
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
