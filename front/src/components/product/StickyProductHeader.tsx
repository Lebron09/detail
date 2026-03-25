'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Heart, BarChart2, Droplets, Wind, Shield, Wrench } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { type Product } from '@/types';
import { formatPrice } from '@/utils';

interface StickyProductHeaderProps {
    product: Product;
}

export const StickyProductHeader: React.FC<StickyProductHeaderProps> = ({ product }) => {
    const [isVisible, setIsVisible] = useState(false);
    const categoryKey = `${product.category?.slug || ''} ${product.category?.name || ''}`.toLowerCase();
    const ServiceIcon = categoryKey.includes('dop-uslugi')
        ? Wind
        : categoryKey.includes('obrabotka')
            ? Shield
            : categoryKey.includes('shinomontazh')
                ? Wrench
                : Droplets;

    useEffect(() => {
        const handleScroll = () => {

            setIsVisible(window.scrollY > 600);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <AnimatePresence>
            {isVisible ? <motion.div
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -100, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="fixed bottom-[80px] lg:bottom-auto lg:top-0 left-4 right-4 lg:left-0 lg:right-0 py-3 lg:py-0 lg:h-[80px] bg-[#0a0a0a]/95 lg:bg-[#0a0a0a]/90 backdrop-blur-xl border border-zinc-800 rounded-2xl lg:rounded-none lg:border-t-0 lg:border-x-0 lg:border-b lg:border-zinc-800 z-[100] shadow-[0_8px_30px_-10px_rgba(0,0,0,0.5)] lg:shadow-lg lg:shadow-black/30"
            >
                <div className="container h-full flex flex-col justify-center lg:flex-row lg:items-center lg:justify-between px-4 sm:px-6 lg:px-8">
                    {/* Desktop: Image, Title, Price */}
                    <div className="hidden lg:flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#111111] rounded-lg border border-zinc-700 flex items-center justify-center text-primary ring-1 ring-primary/20">
                            <ServiceIcon size={22} strokeWidth={1.8} />
                        </div>
                        <div>
                            <h3 className="font-bold text-white line-clamp-1">{product.title}</h3>
                            <div className="text-sm font-medium text-primary">{formatPrice(product.price)}</div>
                        </div>
                    </div>

                    {/* Mobile & Desktop Actions */}
                    <div className="flex items-center justify-between lg:justify-end gap-3 w-full lg:w-auto">
                        {/* Mobile Info (Hidden on Desktop) */}
                        <div className="flex flex-col lg:hidden flex-1 min-w-0 pr-2">
                            <div className="text-sm sm:text-base font-bold text-primary leading-tight">
                                {formatPrice(product.price)}
                            </div>
                            <div className="text-[10px] sm:text-xs text-gray-500 truncate mt-0.5">
                                {product.title}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button className="hidden sm:flex w-10 h-10 rounded-full border border-zinc-700 items-center justify-center text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-colors">
                                <Heart size={18} />
                            </button>
                            <button className="hidden sm:flex w-10 h-10 rounded-full border border-zinc-700 items-center justify-center text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-colors">
                                <BarChart2 size={18} />
                            </button>

                            <button
                                onClick={() => window.dispatchEvent(new CustomEvent('open-consultation-modal', { detail: { productName: product.title, productUrl: window.location.href } }))}
                                className="h-11 px-5 sm:px-8 rounded-xl sm:rounded-full font-bold flex items-center gap-2 text-sm sm:text-base transition-all bg-primary text-white shadow-primary/20 shadow-lg hover:shadow-primary/40 hover:-translate-y-0.5"
                            >
                                <Calendar size={18} className="hidden sm:block" />
                                Записаться
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div> : null}
        </AnimatePresence>
    );
};
