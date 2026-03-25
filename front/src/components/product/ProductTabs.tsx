'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { formatSpecValue, getSpecLabel, sortSpecKeys } from '@/lib/specs';
import { type Product } from '@/types';

interface ProductTabsProps {
    product: Product;
}

export const ProductTabs: React.FC<ProductTabsProps> = ({ product }) => {
    const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>('description');

    const tabs = [
        { id: 'description', label: 'Описание' },
        { id: 'specs', label: 'Характеристики' },
        { id: 'reviews', label: 'Отзывы' },
    ] as const;

    return (
        <div className="bg-[#111111] rounded-[24px] md:rounded-3xl p-6 md:p-8 overflow-hidden border border-zinc-800 shadow-lg shadow-black/25">
            <div className="flex gap-2 md:gap-4 mb-6 border-b border-zinc-800 overflow-x-auto no-scrollbar">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`py-3 px-3 md:px-6 text-sm md:text-base font-medium transition-colors relative whitespace-nowrap flex-shrink-0 ${activeTab === tab.id
                            ? 'text-primary after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-primary'
                            : 'text-gray-500 hover:text-white'
                            }`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="py-2 md:py-4">
                {activeTab === 'description' && (
                    <div className="prose max-w-none">
                        {product.description ? (
                            <div 
                                className="text-gray-400 leading-relaxed product-description-markdown"
                                dangerouslySetInnerHTML={{ __html: product.description }}
                            />
                        ) : (
                            <p className="text-gray-400 leading-relaxed whitespace-pre-line">
                                {`${product.title} - высококачественный товар от надежного производителя. Идеально подходит для повседневного использования.`}
                            </p>
                        )}
                    </div>
                )}

                {activeTab === 'specs' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                        <div className="flex justify-between py-3 border-b border-zinc-800">
                            <span className="text-gray-500">Артикул</span>
                            <span className="font-medium text-right text-white">{product.productCode}</span>
                        </div>

                        {sortSpecKeys(Object.keys(product.specs)).map((key) => {
                            const formatted = formatSpecValue(product.specs[key as keyof typeof product.specs]);
                            if (formatted === null) return null;
                            return (
                                <div key={key} className="flex justify-between py-3 border-b border-zinc-800">
                                    <span className="text-gray-500">{getSpecLabel(key)}</span>
                                    <span className="font-medium text-right text-white">{formatted}</span>
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'reviews' && (
                    <div className="text-center py-8 text-gray-500">
                        Отзывов пока нет. Будьте первым!
                    </div>
                )}
            </div>
        </div>
    );
};
