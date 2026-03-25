'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Heart, BarChart2, Truck, Shield, Check, Package, Share2, Star, Phone, ChevronRight, ChevronDown, Zap, Sparkles, ArrowRight, Layers, Calendar } from 'lucide-react';
import React, { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProductGallery, ProductTabs, ProductVariants } from '@/components/product';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { useRecommendations } from '@/context/RecommendationContext';
import { Product, AddonGroup } from '@/types';
import { formatPrice } from '@/utils';
import { ShoppingCart } from 'lucide-react';
import ProductAddons from './ProductAddons';

interface ProductDetailsProps {
    product: Product;
    addons?: AddonGroup[];
}

export default function ProductDetails({ product: initialProduct, addons }: ProductDetailsProps) {
    const router = useRouter();
    const [currentProduct, setCurrentProduct] = useState<Product>(initialProduct);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        setCurrentProduct(initialProduct);
    }, [initialProduct]);

    const { trackProductView } = useRecommendations();

    useEffect(() => {
        if (currentProduct) trackProductView(currentProduct);
    }, [currentProduct, trackProductView]);

    const [selectedAddonsMap, setSelectedAddonsMap] = useState<Record<number, number[]>>({});
    const [isBundleExpanded, setIsBundleExpanded] = useState(false);

    useEffect(() => {
        if (!addons) return;
        const initialMap: Record<number, number[]> = {};
        addons.forEach(g => {
            const defaultOptions = g.options.filter(o => o.isDefault).map(o => o.id);
            if (defaultOptions.length > 0) {
                initialMap[g.id] = defaultOptions;
            } else if (g.isRequired && g.options.length > 0) {
                initialMap[g.id] = [g.options[0].id];
            }
        });
        setSelectedAddonsMap(initialMap);
    }, [addons]);

    const getAddonPrice = useCallback((optionId: number) => {
        for (const g of addons || []) {
            const opt = g.options.find(o => o.id === optionId);
            if (opt) {
                const base = Number(currentProduct.price) || 0;
                if (opt.priceType === 'FIXED') return Number(opt.priceValue) || 0;
                if (opt.priceType === 'PERCENTAGE') return (base * (Number(opt.priceValue) || 0)) / 100;
            }
        }
        return 0;
    }, [addons, currentProduct]);

    const currentAddonsPrice = React.useMemo(() => {
        let sum = 0;
        Object.values(selectedAddonsMap).forEach(optionIds => {
            optionIds.forEach(id => {
                sum += getAddonPrice(id);
            });
        });
        return sum;
    }, [selectedAddonsMap, getAddonPrice]);

    const complementaryList = (currentProduct.complementaryProducts?.length ? currentProduct.complementaryProducts : initialProduct.complementaryProducts) || [];
    const basePrice = currentProduct ? (Number(currentProduct.price) || 0) + (Number(currentAddonsPrice) || 0) : 0;
    const finalPrice = basePrice;

    const handleVariantSelect = useCallback((newVariant: Product) => {
        setCurrentProduct(newVariant);
        window.history.replaceState(null, '', `/catalog/${newVariant.id}`);
        document.title = `${newVariant.title} - Technohaos`;
    }, []);

    const breadcrumbs = [
        { label: 'Каталог', href: '/catalog' },
        { label: currentProduct.category?.name || 'Категория', href: `/catalog/${currentProduct.category?.slug || ''}` },
        { label: currentProduct.title }
    ];

    const openConsultation = () => window.dispatchEvent(new CustomEvent('open-consultation-modal', {
        detail: { productName: currentProduct.title, productUrl: window.location.href }
    }));

    if (!isMounted) return null;

    return (
        <AnimatePresence mode="wait">
            <motion.main
                key={currentProduct.id}
                initial={{ opacity: 0.8 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="min-h-screen md:pt-16 pb-32 md:pb-20 bg-black"
            >
                <div className="container px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
                    <div className="inline-flex items-center px-4 py-2 rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-zinc-700/80 shadow-sm mb-2">
                        <Breadcrumbs items={breadcrumbs} />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-4 sm:mt-8">
                        { }
                        <div className="lg:col-span-7">
                            <div className="sticky top-28 xl:top-32 rounded-[2.5rem] bg-[#111111] border border-zinc-800 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.45)] overflow-hidden ring-1 ring-primary/10">
                                <ProductGallery product={currentProduct} />
                            </div>
                        </div>

                        { }
                        <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-4 self-start">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-gray-500 font-medium tracking-wide">Код: {currentProduct.productCode}</span>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            onClick={() => {
                                                if (navigator.share) {
                                                    navigator.share({ title: currentProduct.title, url: window.location.href });
                                                } else {
                                                    navigator.clipboard.writeText(window.location.href);
                                                    // Optional: add a toast notification here if needed
                                                }
                                            }}
                                            className="w-9 h-9 rounded-full bg-[#1a1a1a] flex items-center justify-center text-gray-400 hover:text-primary hover:bg-red-950/50 transition-all duration-300 shadow-sm hover:shadow-md border border-zinc-700"
                                        >
                                            <Share2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                <motion.h1
                                    key={`title-${currentProduct.id}`}
                                    initial={{ y: 5, opacity: 0.8 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold font-heading text-white mb-2 md:mb-4 leading-tight"
                                >
                                    {currentProduct.title}
                                </motion.h1>

                                <div className="flex flex-wrap items-center gap-3 md:gap-4 mb-3 md:mb-6">
                                    <div className="flex items-center gap-1 text-warning bg-warning/10 px-2 py-1 rounded-lg">
                                        <Star size={16} fill="currentColor" />
                                        <span className="font-bold text-sm">{currentProduct.rating}</span>
                                    </div>
                                    <span className="text-sm text-gray-400 hover:text-primary cursor-pointer transition-colors border-b border-dashed border-zinc-600 hover:border-primary">
                                        {currentProduct.reviewCount} отзывов
                                    </span>
                                </div>
                            </div>

                            {/* Buy Card */}
                            <div className="bg-[#111111] rounded-[1.5rem] sm:rounded-[2.5rem] p-4 sm:p-8 border border-zinc-800 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.4)] transition-shadow hover:shadow-[0_16px_60px_-15px_rgba(225,29,72,0.12)] ring-1 ring-primary/5">
                                <motion.div
                                    key={`price-${currentProduct.id}`}
                                    className="flex flex-col gap-1 mb-6"
                                >
                                    <div className="flex items-baseline gap-3">
                                        <span className="text-3xl sm:text-4xl md:text-5xl font-black text-primary tabular-nums tracking-tight">
                                            {finalPrice.toLocaleString('ru-RU')}
                                            <span className="ml-1.5 text-lg sm:text-xl font-bold text-gray-400">BYN</span>
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {currentProduct.oldPrice && (
                                            <span className="text-xl text-gray-500 line-through decoration-1">{formatPrice(currentProduct.oldPrice)}</span>
                                        )}
                                        {currentProduct.discount && (
                                            <span className="bg-rose-500 text-white text-[11px] font-black px-2.5 py-1 rounded-full uppercase tracking-wide shadow-md">
                                                -{currentProduct.discount}%
                                            </span>
                                        )}
                                    </div>

                                </motion.div>

                                <ProductVariants
                                    product={currentProduct}
                                    onVariantSelect={handleVariantSelect}
                                />
                                {complementaryList && complementaryList.length > 0 && (
                                    <section className="mt-8 mb-6 overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-red-950/35 via-zinc-900 to-zinc-950 border border-primary/25 shadow-[0_20px_50px_-20px_rgba(225,29,72,0.18)]">
                                        <div 
                                            onClick={() => setIsBundleExpanded(!isBundleExpanded)}
                                            className="relative px-6 py-4 border-b border-primary/20 bg-[#0a0a0a]/60 backdrop-blur-md flex items-center justify-between gap-4 overflow-hidden cursor-pointer group/header"
                                        >
                                            <div className="absolute top-0 right-0 w-40 h-40 bg-red-500/20 rounded-full -mr-20 -mt-20 blur-[80px] pointer-events-none animate-pulse" />
                                            <div className="absolute bottom-0 left-0 w-24 h-24 bg-rose-600/10 rounded-full -ml-12 -mb-12 blur-[60px] pointer-events-none" />

                                            <div className="flex items-center gap-5 relative z-10">
                                                <div className="relative group">
                                                    <div className="absolute inset-0 bg-primary blur-xl opacity-35 group-hover:opacity-55 transition-opacity duration-700" />
                                                    <div className="w-13 h-13 rounded-[1.25rem] bg-[#0a0a0a] flex items-center justify-center text-white shadow-2xl relative overflow-hidden border border-red-500/30 group-header:scale-110 transition-transform duration-500">
                                                        <div className="absolute inset-0 bg-gradient-to-br from-primary/50 via-transparent to-transparent opacity-50" />
                                                        <Sparkles size={24} strokeWidth={2.5} className="relative z-10" />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col">
                                                    <h3 className="text-[19px] font-black text-white leading-none tracking-tight">Вместе дешевле</h3>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <span className="text-[11px] font-black text-primary uppercase tracking-widest">{isBundleExpanded ? 'Свернуть' : 'Развернуть набор'}</span>
                                                        <motion.div animate={{ rotate: isBundleExpanded ? 180 : 0 }} transition={{ duration: 0.4 }}>
                                                            <ChevronDown size={14} className="text-primary" strokeWidth={3} />
                                                        </motion.div>
                                                    </div>
                                                </div>
                                            </div>

                                        </div>

                                        <AnimatePresence initial={false}>
                                            {isBundleExpanded && (
                                                <motion.div
                                                    key="bundle-content"
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="p-4 sm:p-6 flex flex-col gap-6">
                                            {complementaryList.map((cp, idx) => {
                                                const cpPrice = Number(cp.price) || 0;
                                                const isLast = idx === complementaryList.length - 1;

                                                return (
                                                    <React.Fragment key={cp.id}>
                                                        <motion.div
                                                                initial={{ opacity: 0, scale: 0.98 }}
                                                                animate={{ opacity: 1, scale: 1 }}
                                                                transition={{ delay: idx * 0.05, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
                                                                className={`group relative flex items-center gap-4 sm:gap-6 p-4 sm:p-5 rounded-[2.5rem] border-[1.5px] transition-all duration-700 bg-[#111111]/60 border-zinc-700 hover:border-primary/40 hover:bg-[#111111] hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.35)]`}
                                                            >
                                                                {/* Crystal Glow Inner */}
                                                                <div className={`absolute inset-0 rounded-[2.5rem] pointer-events-none transition-opacity duration-700 opacity-0`} 
                                                                    style={{ 
                                                                        boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.8)',
                                                                        background: 'radial-gradient(circle at 0% 0%, rgba(255,255,255,0.2) 0%, transparent 60%)'
                                                                    }} 
                                                                />
                                                            {/* Mini Image Container with Glow */}
                                                            <div className="relative flex-shrink-0">
                                                                <div className={`absolute inset-0 rounded-2xl sm:rounded-[2rem] blur-2xl transition-opacity duration-700 bg-transparent opacity-0 group-hover:bg-red-500/10 group-hover:opacity-100`} />
                                                                <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl sm:rounded-[2rem] overflow-hidden bg-[#111111] flex-shrink-0 border border-zinc-700 shadow-sm relative z-10 transition-transform group-hover:scale-110 duration-700">
                                                                    <img src={cp.image} alt={cp.title} className="w-full h-full object-contain p-2 sm:p-3" />
                                                                </div>
                                                            </div>

                                                            {/* Content Area with Elite Layout */}
                                                            <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                                <div className="flex-1 min-w-0">
                                                                    {/* Enhanced Typographic Hierarchy */}
                                                                    <div className="flex flex-col gap-1 mb-3">
                                                                        {(() => {
                                                                            const parts = cp.title.split(':');
                                                                            const mainTitle = parts[0];
                                                                            const subTitle = parts.slice(1).join(':');
                                                                            return (
                                                                                <>
                                                                                    <h4 className="text-[16px] sm:text-[19px] font-black text-white leading-tight tracking-tight group-hover:text-primary transition-colors">
                                                                                        {mainTitle}
                                                                                    </h4>
                                                                                    {subTitle && (
                                                                                        <p className="text-[12px] sm:text-[13px] font-semibold text-gray-500 leading-snug mt-1 opacity-90">
                                                                                            {subTitle.trim()}
                                                                                        </p>
                                                                                    )}
                                                                                </>
                                                                            );
                                                                        })()}
                                                                    </div>

                                                                    <div className="flex flex-col gap-1 sm:min-h-0">
                                                                        <div className="h-4 flex items-center">
                                                                        </div>
                                                                        
                                                                        <div className="flex items-baseline gap-1.5">
                                                                            <span className="text-[18px] sm:text-[24px] font-black text-primary tracking-tighter leading-none">
                                                                                {cpPrice.toLocaleString('ru-RU')}
                                                                            </span>
                                                                            <span className="text-[10px] sm:text-[11px] font-black text-rose-300 uppercase tracking-widest leading-none">BYN</span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="flex items-center gap-2 sm:self-center">
                                                                    <button
                                                                        type="button"
                                                                        onClick={(e) => { 
                                                                            e.stopPropagation(); 
                                                                            window.dispatchEvent(new CustomEvent('open-consultation-modal', {
                                                                                detail: { productName: cp.title, productUrl: window.location.origin + `/catalog/${cp.id}` }
                                                                            }));
                                                                        }}
                                                                        className={`flex-1 sm:flex-none h-11 sm:h-12 px-6 sm:px-8 rounded-full text-[13px] font-black transition-all flex items-center justify-center gap-2.5 whitespace-nowrap active:scale-95 duration-500 bg-primary text-white hover:bg-primary-hover shadow-[0_15px_35px_-10px_rgba(225,29,72,0.45)]`}
                                                                    >
                                                                        <div className="p-1 rounded-full bg-[#0a0a0a]/20"><Calendar size={14} strokeWidth={3} /></div>
                                                                        <span className="inline">Записаться</span>
                                                                    </button>

                                                                    <Link
                                                                        href={`/catalog/${cp.id}`}
                                                                        onClick={(e) => e.stopPropagation()}
                                                                        className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#1a1a1a] border border-zinc-600 flex items-center justify-center text-gray-400 hover:text-primary hover:border-primary/50 hover:shadow-xl transition-all duration-300"
                                                                    >
                                                                        <Layers size={18} strokeWidth={2.5} />
                                                                    </Link>
                                                                </div>
                                                            </div>
                                                        </motion.div>

                                                        {!isLast && (
                                                            <div className="flex justify-center -my-3 sm:-my-4 relative z-20 overflow-visible">
                                                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1px] h-12 bg-gradient-to-b from-primary/30 via-primary/60 to-primary/30 opacity-50 hidden sm:block" />
                                                                <div className="group/plus relative w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center perspective-[1000px]">
                                                                    <div className="absolute inset-0 bg-[#111111] border-[1.5px] border-primary/35 rounded-2xl sm:rounded-[1.25rem] shadow-[0_10px_25px_-5px_rgba(225,29,72,0.2)] group-hover/plus:rotate-[360deg] group-hover/plus:scale-110 transition-all duration-1000 ease-in-out" />
                                                                    <div className="absolute inset-[-4px] bg-primary/15 rounded-full animate-ping opacity-20 pointer-events-none" />
                                                                    <span className="text-[22px] sm:text-[26px] font-black text-primary relative z-10 leading-none group-hover/plus:scale-125 transition-transform">+</span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </React.Fragment>
                                                );
                                            })}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </section>
                                )}

                                {addons && addons.length > 0 && (
                                    <div className="mb-6">
                                        <ProductAddons
                                            addons={addons}
                                            selectedMap={selectedAddonsMap}
                                            onChange={(groupId, optionIds) => setSelectedAddonsMap(prev => ({ ...prev, [groupId]: optionIds }))}
                                            basePrice={currentProduct.price}
                                        />
                                    </div>
                                )}

                                {/* Actions Group */}
                                <div className="flex flex-col gap-3">
                                    <div className="flex gap-2 sm:gap-3">
                                        {currentProduct.inStock ? (
                                            <button
                                                className="flex-1 h-12 sm:h-16 rounded-[1rem] sm:rounded-2xl font-bold text-[14px] sm:text-base flex items-center justify-center gap-2 sm:gap-3 transition-all bg-primary text-white shadow-[0_8px_20px_-6px_rgba(var(--color-primary-rgb),0.5)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-6px_rgba(var(--color-primary-rgb),0.6)] active:scale-[0.98]"
                                                onClick={openConsultation}
                                            >
                                                <Calendar size={20} className="sm:w-[22px] sm:h-[22px]" strokeWidth={2.5} />
                                                Записаться на услугу
                                            </button>
                                        ) : (
                                            <Link
                                                href="/contacts"
                                                className="flex-1 h-12 sm:h-16 rounded-[1rem] sm:rounded-2xl font-bold flex items-center justify-center gap-2 sm:gap-3 transition-all bg-gray-900 text-white hover:-translate-y-0.5 hover:bg-black shadow-[0_8px_20px_-6px_rgba(0,0,0,0.3)] text-[14px] sm:text-base"
                                            >
                                                <Phone size={20} className="sm:w-[22px] sm:h-[22px]" />
                                                Уточнить наличие
                                            </Link>
                                        )}
                                    </div>

                                    <div className="mt-6 pt-6 border-t border-zinc-800">
                                        <div className="grid grid-cols-3 gap-3">
                                            {[
                                                { icon: Truck, title: 'Быстро', desc: '', id: 'fast', color: 'text-primary', bg: 'bg-red-500/10' },
                                                { icon: Shield, title: 'Надежно', desc: '', id: 'reliable', color: 'text-emerald-400', bg: 'bg-emerald-950/50' },
                                                { icon: Check, title: 'Качественно', desc: '', id: 'quality', color: 'text-rose-300', bg: 'bg-red-950/40' },
                                            ].map((item) => (
                                                <div key={item.id} className="flex flex-col items-center text-center group cursor-default">
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 transition-all group-hover:scale-110 shadow-sm ring-1 ring-white/5 ${item.bg} ${item.color}`}>
                                                        <item.icon size={18} strokeWidth={2.5} />
                                                    </div>
                                                    <span className="text-[11px] font-bold text-white leading-none mb-1">{item.title}</span>
                                                    {item.desc ? <span className="text-[10px] text-gray-500 font-medium leading-tight">{item.desc}</span> : null}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 sm:mt-20 mb-8 sm:mb-12">
                        <ProductTabs product={currentProduct} />
                    </div>
                </div>
            </motion.main>

            {/* Mobile sticky bottom bar */}
            <div
                className="md:hidden fixed bottom-6 left-4 right-4 z-[200] bg-gray-900/95 backdrop-blur-xl rounded-[2rem] p-2.5 flex gap-2.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.4)] border border-white/10"
            >
                {/* Consultation — Deep Dark Focus */}
                <button
                    onClick={openConsultation}
                    className="flex-1 h-14 rounded-[1.5rem] bg-[#0a0a0a]/10 hover:bg-[#0a0a0a]/20 text-white flex flex-col items-center justify-center gap-[1px] transition-all border border-white/5 active:scale-95"
                >
                    <span className="text-[14px] font-black leading-none tracking-tight">Бесплатная</span>
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] leading-none opacity-60 mt-1">консультация</span>
                </button>

                {/* Book now — High Contrast Kinetic Button */}
                {currentProduct.inStock ? (
                    <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={openConsultation}
                        className="flex-[1.4] h-14 rounded-[1.5rem] bg-gradient-to-r from-primary to-red-900 text-white font-black text-[15px] flex items-center justify-center gap-2.5 shadow-[0_10px_25px_-5px_rgba(var(--color-primary-rgb),0.5)] active:brightness-110 transition-all border border-white/20"
                    >
                        <Calendar size={18} strokeWidth={3} className="animate-pulse" />
                        <span>Записаться</span>
                    </motion.button>
                ) : (
                    <Link
                        href="/contacts"
                        className="flex-[1.4] h-14 rounded-[1.5rem] bg-primary text-white font-bold text-[15px] flex items-center justify-center gap-2.5 shadow-lg shadow-primary/30 border border-primary/40"
                    >
                        <Phone size={18} />
                        <span>Уточнить</span>
                    </Link>
                )}
            </div>
        </AnimatePresence>
    );
}
