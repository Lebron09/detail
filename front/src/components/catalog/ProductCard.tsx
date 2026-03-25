'use client';

import { motion } from 'framer-motion';
import { BarChart2, Check, Heart, Eye, Calendar, Zap, ChevronLeft, ChevronRight, Droplets, Wind, Shield, Wrench } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import React, { useState, useCallback, memo, useRef } from 'react';
import { type Product } from '@/types';

const WINDOW = 5;

function getServiceIcon(product: Product) {
    const slug = (product.category?.slug || '').toLowerCase();
    const name = (product.category?.name || '').toLowerCase();
    const key = `${slug} ${name}`;

    if (key.includes('moyka')) return Droplets;
    if (key.includes('dop-uslugi')) return Wind;
    if (key.includes('obrabotka')) return Shield;
    if (key.includes('shinomontazh')) return Wrench;
    return Droplets;
}

function getDotSize(idx: number, current: number, windowStart: number, windowEnd: number, total: number) {
    if (idx === current) return 'w-4 h-1.5 bg-primary';
    const distFromCenter = Math.abs(idx - current);
    const isWindowEdge = (idx === windowStart || idx === windowEnd) && total > WINDOW;
    if (isWindowEdge) return 'w-1 h-1 bg-black/15';
    if (distFromCenter === 1) return 'w-1.5 h-1.5 bg-black/30';
    return 'w-1.5 h-1.5 bg-black/20';
}

const SlidingDots: React.FC<{
    total: number;
    current: number;
    onDotClick: (e: React.MouseEvent, idx: number) => void;
}> = ({ total, current, onDotClick }) => {
    const half = Math.floor(WINDOW / 2);
    let start = Math.max(0, current - half);
    let end = Math.min(total - 1, start + WINDOW - 1);
    if (end - start < WINDOW - 1) start = Math.max(0, end - WINDOW + 1);

    const dots = Array.from({ length: end - start + 1 }, (_, i) => start + i);

    return (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-30 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200">
            <div className="flex items-center gap-1">
                {dots.map(idx => (
                    <button
                        key={idx}
                        onClick={(e) => onDotClick(e, idx)}
                        className={`rounded-full transition-all duration-200 ${getDotSize(idx, current, start, end, total)}`}
                    />
                ))}
            </div>
        </div>
    );
};

interface ProductCardProps {
    product: Product;
    onQuickView?: (product: Product) => void;
    priority?: boolean;
}

const ProductCardComponent: React.FC<ProductCardProps> = ({
    product,
    onQuickView,
    priority = false
}) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const touchStartX = useRef<number | null>(null);
    const touchStartY = useRef<number | null>(null);

    const allImages = product.images && product.images.length > 0
        ? product.images
        : product.image ? [product.image] : [];
    const hasMultipleImages = allImages.length > 1;

    const goToPrev = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setCurrentImageIndex(i => (i - 1 + allImages.length) % allImages.length);
    }, [allImages.length]);

    const goToNext = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setCurrentImageIndex(i => (i + 1) % allImages.length);
    }, [allImages.length]);

    const goToIndex = useCallback((e: React.MouseEvent, idx: number) => {
        e.preventDefault();
        e.stopPropagation();
        setCurrentImageIndex(idx);
    }, []);

    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
    }, []);

    const handleTouchEnd = useCallback((e: React.TouchEvent) => {
        if (touchStartX.current === null || touchStartY.current === null) return;
        const deltaX = e.changedTouches[0].clientX - touchStartX.current;
        const deltaY = e.changedTouches[0].clientY - touchStartY.current;
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 30) {
            setCurrentImageIndex(i =>
                deltaX < 0
                    ? (i + 1) % allImages.length
                    : (i - 1 + allImages.length) % allImages.length
            );
        }
        touchStartX.current = null;
        touchStartY.current = null;
    }, [allImages.length]);

    const handleBookService = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        window.dispatchEvent(
            new CustomEvent('open-consultation-modal', {
                detail: {
                    productName: product.title,
                    productUrl: window.location.origin + `/catalog/${product.id}`
                }
            })
        );
    }, [product]);

    const handleQuickView = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onQuickView?.(product);
    }, [product, onQuickView]);

    return (
        <motion.div
            className="group relative bg-[#111111]/90 p-3 md:p-5 rounded-[20px] md:rounded-[32px] transition-all duration-400 hover:shadow-[0_24px_48px_-8px_rgba(0,0,0,0.55)] hover:shadow-primary/10 hover:-translate-y-2 border border-zinc-800 hover:border-red-500/30 flex flex-col h-full overflow-hidden"
        >
            { }
            <div className="absolute top-3 left-3 md:top-5 md:left-5 z-20 flex flex-col gap-1.5 md:gap-2">
                {product.discount ? <span className="bg-primary text-white text-[9px] md:text-[10px] font-bold px-2 py-1 md:px-3 md:py-1.5 rounded-full shadow-lg shadow-primary/20 backdrop-blur-sm">
                    -{product.discount}%
                </span> : null}
                {product.isNew ? <span className="bg-rose-950/80 text-rose-300 text-[9px] md:text-[10px] font-bold px-2 py-1 md:px-3 md:py-1.5 rounded-full border border-rose-500/40">
                    НОВИНКА
                </span> : null}
                {product.isHit ? <span className="bg-red-950/80 text-rose-300 text-[9px] md:text-[10px] font-bold px-2 py-1 md:px-3 md:py-1.5 rounded-full border border-primary/40 flex items-center gap-1">
                    <Zap size={10} fill="currentColor" /> ХИТ
                </span> : null}
            </div>

            <Link
                href={`/catalog/${product.id}`}
                className="block relative w-full aspect-[4/5] mb-3 md:mb-6 rounded-[16px] md:rounded-[24px] overflow-hidden bg-[#0a0a0a]/80"
                onTouchStart={hasMultipleImages ? handleTouchStart : undefined}
                onTouchEnd={hasMultipleImages ? handleTouchEnd : undefined}
            >
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0" />
                <div className="absolute inset-0 flex items-center justify-center">
                    {allImages[currentImageIndex] ? (
                        <Image
                            src={allImages[currentImageIndex]}
                            alt={product.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                    ) : (
                        <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-[#111111] border border-zinc-700 shadow-lg shadow-black/30 flex items-center justify-center transition-transform duration-500 group-hover:scale-110 relative z-10 ring-1 ring-primary/15">
                            {(() => {
                                const ServiceIcon = getServiceIcon(product);
                                return <ServiceIcon className="w-10 h-10 md:w-12 md:h-12 text-primary" strokeWidth={1.8} />;
                            })()}
                        </div>
                    )}
                </div>

                {hasMultipleImages && (
                    <>
                        {/* desktop arrows */}
                        <button
                            onClick={goToPrev}
                            className="hidden md:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-30 w-7 h-7 rounded-full bg-[#111111]/90 backdrop-blur-sm items-center justify-center shadow-md border border-zinc-700 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-primary hover:text-white hover:scale-110 text-gray-200"
                        >
                            <ChevronLeft size={14} strokeWidth={2.5} />
                        </button>
                        <button
                            onClick={goToNext}
                            className="hidden md:flex absolute right-1.5 top-1/2 -translate-y-1/2 z-30 w-7 h-7 rounded-full bg-[#111111]/90 backdrop-blur-sm items-center justify-center shadow-md border border-zinc-700 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-primary hover:text-white hover:scale-110 text-gray-200"
                        >
                            <ChevronRight size={14} strokeWidth={2.5} />
                        </button>

                        {/* mobile tap zones */}
                        <button
                            onClick={goToPrev}
                            className="md:hidden absolute left-0 top-0 w-1/2 h-[calc(100%-24px)] z-30"
                            aria-label="Предыдущее фото"
                        />
                        <button
                            onClick={goToNext}
                            className="md:hidden absolute right-0 top-0 w-1/2 h-[calc(100%-24px)] z-30"
                            aria-label="Следующее фото"
                        />

                        {/* sliding window dots indicator */}
                        <SlidingDots
                            total={allImages.length}
                            current={currentImageIndex}
                            onDotClick={goToIndex}
                        />
                    </>
                )}

                {onQuickView ? <div className="hidden md:block absolute bottom-4 left-1/2 -translate-x-1/2 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0 w-max">
                    <button
                        onClick={handleQuickView}
                        className="bg-primary/95 backdrop-blur-md text-white px-5 py-2.5 rounded-full font-bold text-xs flex items-center gap-2 shadow-lg shadow-primary/30 hover:bg-primary-hover transition-all duration-300 border border-primary/40"
                    >
                        <Eye size={14} />
                        Быстрый просмотр
                    </button>
                </div> : null}
            </Link>

            { }
            <div className="flex flex-col flex-grow">
                <div className="text-[9px] md:text-[10px] uppercase tracking-wider text-gray-500 mb-1 md:mb-2 font-bold">
                    {product.category?.name || 'Категория'}
                </div>
                <Link href={`/catalog/${product.id}`} className="flex-grow group-hover:text-primary transition-colors">
                    <h3 className="font-heading font-bold text-xs md:text-sm leading-[1.4] md:leading-[1.5] text-white line-clamp-2 mb-2">
                        {product.title}
                    </h3>
                </Link>

                <div className="mt-auto flex items-center justify-between pt-2 md:pt-3 border-t border-dashed border-zinc-800">
                    <div className="flex flex-col">
                        {product.oldPrice ? <span className="text-[10px] md:text-xs text-gray-500 line-through mb-0.5">
                            {product.oldPrice.toLocaleString('ru-RU')} BYN
                        </span> : null}
                        <div className="flex items-baseline gap-1">
                            <span className={`font-bold text-sm md:text-base text-primary group-hover:text-rose-300 transition-colors`}>
                                {product.price.toLocaleString('ru-RU')}
                            </span>
                            <span className="text-[10px] md:text-xs font-medium text-gray-500">BYN</span>
                        </div>
                    </div>

                    <button
                        onClick={handleBookService}
                        className="w-9 h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm hover:shadow-lg hover:scale-110 bg-primary text-white hover:bg-primary-hover hover:shadow-primary/40"
                        title="Записаться"
                    >
                        <Calendar size={17} className="md:w-[19px] md:h-[19px]" strokeWidth={2} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export const ProductCard = memo(ProductCardComponent);
