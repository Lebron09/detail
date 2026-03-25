'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Star, Check, Play, Droplets, Wind, Shield, Wrench } from 'lucide-react';
import React from 'react';
import { type Product } from '@/data/products';

interface QuickViewModalProps {
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, isOpen, onClose }) => {
    if (!product) return null;

    const categoryKey = `${product.category?.slug || ''} ${product.category?.name || ''}`.toLowerCase();
    const ServiceIcon = categoryKey.includes('dop-uslugi')
        ? Wind
        : categoryKey.includes('obrabotka')
            ? Shield
            : categoryKey.includes('shinomontazh')
                ? Wrench
                : Droplets;

    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const renderStars = (rating: number) => {
        return (
            <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        size={18}
                        className={star <= rating ? 'text-warning' : 'text-gray-300'}
                        fill={star <= rating ? '#FFB800' : 'none'}
                    />
                ))}
            </div>
        );
    };

    return (
        <AnimatePresence>
            {isOpen ? <motion.div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-5"
                    onClick={handleOverlayClick}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <motion.div
                        className="relative bg-[#0a0a0a] rounded-3xl max-w-[900px] w-full max-h-[90vh] overflow-y-auto shadow-[0_25px_80px_rgba(0,0,0,0.3)]"
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: 'spring', duration: 0.4 }}
                    >
                        <button
                            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-[#1a1a1a] grid place-items-center cursor-pointer z-10 transition-all duration-200 text-gray-300 hover:bg-zinc-700"
                            onClick={onClose}
                        >
                            <X size={24} />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {}
                            <div className="relative bg-[#1a1a1a] rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none p-6 md:p-10 flex items-center justify-center min-h-[280px] md:min-h-[400px]">
                                {product.discount ? <span className="absolute top-5 left-5 bg-error text-white text-sm font-bold py-1.5 px-3.5 rounded-lg">
                                        -{product.discount}%
                                    </span> : null}
                                {product.hasVideo ? <span className="absolute top-[60px] left-5 bg-black/80 text-white text-xs font-semibold py-1.5 px-3 rounded-md flex items-center gap-1.5">
                                        <Play size={14} fill="white" />
                                        Видео
                                    </span> : null}
                                <div className="w-28 h-28 md:w-36 md:h-36 rounded-[2rem] bg-[#0a0a0a] border border-zinc-800 shadow-sm flex items-center justify-center">
                                    <ServiceIcon className="w-14 h-14 md:w-20 md:h-20 text-primary" strokeWidth={1.8} />
                                </div>
                            </div>

                            {}
                            <div className="p-6 md:py-10 md:pr-10 md:pl-0 flex flex-col gap-3">
                                <div className="flex gap-2">
                                    {product.isHit ? <span className="bg-gradient-to-br from-primary to-[#FF8C42] text-white text-[11px] font-bold py-1 px-3 rounded-md uppercase">
                                            Хит
                                        </span> : null}
                                    {product.isNew ? <span className="bg-gradient-to-br from-success to-[#7BED9F] text-white text-[11px] font-bold py-1 px-3 rounded-md uppercase">
                                            Новинка
                                        </span> : null}
                                </div>

                                <span className="text-xs text-gray-400">Код: {product.productCode}</span>
                                <h2 className="text-[22px] font-bold text-white leading-tight m-0 font-sofia">
                                    {product.title}
                                </h2>

                                <div className="flex items-center gap-2.5">
                                    {renderStars(product.rating)}
                                    <span className="text-sm text-gray-500">{product.reviewCount} отзывов</span>
                                </div>

                                {}
                                <div className="flex flex-col gap-2 p-4 bg-[#111111] rounded-xl my-2">
                                    {product.specs.brand ? <div className="flex justify-between text-[13px]">
                                            <span className="text-gray-500">Бренд</span>
                                            <span className="text-gray-300 font-medium">{product.specs.brand}</span>
                                        </div> : null}
                                    {product.specs.diagonal ? <div className="flex justify-between text-[13px]">
                                            <span className="text-gray-500">Диагональ</span>
                                            <span className="text-gray-300 font-medium">{product.specs.diagonal}</span>
                                        </div> : null}
                                    {product.specs.resolution ? <div className="flex justify-between text-[13px]">
                                            <span className="text-gray-500">Разрешение</span>
                                            <span className="text-gray-300 font-medium">{product.specs.resolution}</span>
                                        </div> : null}
                                    {product.specs.memory ? <div className="flex justify-between text-[13px]">
                                            <span className="text-gray-500">Память</span>
                                            <span className="text-gray-300 font-medium">{product.specs.memory}</span>
                                        </div> : null}
                                </div>

                                {}
                                <div className="flex items-center gap-3 mt-2">
                                    {product.oldPrice ? <span className="text-base text-gray-400 line-through">
                                            {product.oldPrice.toLocaleString('ru-RU')} BYN
                                        </span> : null}
                                    <span className="font-sofia text-[32px] font-bold text-primary">
                                        {product.price.toLocaleString('ru-RU')} BYN
                                    </span>
                                </div>

                                {}
                                <div className="flex flex-col md:flex-row gap-3 mt-4">
                                    <button
                                        onClick={() => {
                                            onClose();
                                            window.dispatchEvent(new CustomEvent('open-consultation-modal', {
                                                detail: { productName: product.title, productUrl: window.location.origin + `/catalog/${product.id}` }
                                            }));
                                        }}
                                        className="flex-1 h-[52px] rounded-xl bg-primary hover:bg-primary-hover flex items-center justify-center gap-2.5 cursor-pointer transition-all duration-200 text-white font-bold text-[15px] hover:-translate-y-0.5"
                                    >
                                        <Calendar size={20} />
                                        Записаться
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </motion.div> : null}
        </AnimatePresence>
    );
};
