'use client';

import { Percent, Tag } from 'lucide-react';
import React, { useState } from 'react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { QuickViewModal } from '@/components/catalog/QuickViewModal';
import { SaleTimer } from '@/components/ui/SaleTimer';
import { type Product } from '@/types';

interface Props {
    products: Product[];
    bannerTitle: string;
    bannerSubtitle: string;
    bannerEndDate?: string;
    isBannerVisible: boolean;
}

export default function PromotionsClient({ products, bannerTitle, bannerSubtitle, bannerEndDate, isBannerVisible }: Props) {
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

    return (
        <main className="container py-8">
            <div className="flex items-center gap-3 mb-8">
                <Percent className="text-primary" size={36} />
                <h1 className="text-3xl font-bold text-white font-sofia uppercase">Акции</h1>
            </div>

            {isBannerVisible && (
                <div className="bg-gradient-to-r from-primary to-[#FF8C42] rounded-3xl p-8 mb-8 text-white">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                        <Tag size={48} className="shrink-0" />
                        <div className="flex-1 min-w-0">
                            <h2 className="text-2xl font-bold mb-1">{bannerTitle}</h2>
                            <p className="text-white/90">{bannerSubtitle}</p>
                        </div>
                        {bannerEndDate && new Date(bannerEndDate) > new Date() && (
                            <div className="shrink-0">
                                <SaleTimer endDate={new Date(bannerEndDate)} />
                            </div>
                        )}
                    </div>
                </div>
            )}

            {products.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                    <Tag size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>Сейчас нет активных акций</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
                    {products.map(product => (
                        <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
                    ))}
                </div>
            )}

            <QuickViewModal
                product={quickViewProduct}
                isOpen={!!quickViewProduct}
                onClose={() => setQuickViewProduct(null)}
            />
        </main>
    );
}
