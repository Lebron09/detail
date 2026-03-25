'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Search, Mic, Camera, X, ChevronRight, Loader2, Droplets, Wind, Shield, Wrench } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDebounce } from '@/hooks/useDebounce';
import { searchProducts } from '@/lib/api/products';
import { Product } from '@/types';

interface SearchBarProps {
    placeholder?: string;
    onSearch?: (query: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
    placeholder = 'Поиск товаров...',
    onSearch
}) => {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [results, setResults] = useState<Product[]>([]);
    const [showResults, setShowResults] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const [showVoiceToast, setShowVoiceToast] = useState(false);
    const [showImageToast, setShowImageToast] = useState(false);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setShowResults(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const [isLoading, setIsLoading] = useState(false);
    const debouncedQuery = useDebounce(query, 350);

    const highlightMatch = (text: string, highlight: string) => {
        if (!highlight.trim()) return <>{text}</>;
        const regex = new RegExp(`(${highlight})`, 'gi');
        const parts = text.split(regex);
        return (
            <>
                {parts.map((part, i) =>
                    regex.test(part) ? <span key={i} className="text-primary font-bold">{part}</span> : part
                )}
            </>
        );
    };

    useEffect(() => {
        const fetchResults = async () => {
            if (debouncedQuery && debouncedQuery.trim().length >= 1) {
                setIsLoading(true);
                setShowResults(true);
                try {
                    const foundProducts = await searchProducts(debouncedQuery);
                    setResults(foundProducts.slice(0, 5));
                } catch (error) {
                    console.error('Search failed', error);
                    setResults([]);
                } finally {
                    setIsLoading(false);
                }
            } else {
                setResults([]);
                setShowResults(false);
                setIsLoading(false);
            }
        };

        fetchResults();
    }, [debouncedQuery]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const q = query.trim();
        if (!q) return;
        setShowResults(false);
        if (onSearch) {
            onSearch(q);
        } else {
            router.push(`/catalog?search=${encodeURIComponent(q)}`);
        }
    };

    const handleVoiceSearch = () => {
        setShowVoiceToast(true);
        setTimeout(() => setShowVoiceToast(false), 2000);
    };

    const handleImageSearch = () => {
        setShowImageToast(true);
        setTimeout(() => setShowImageToast(false), 2000);
    };

    const clearSearch = () => {
        setQuery('');
        setResults([]);
        setShowResults(false);
    };

    const getServiceIcon = (product: Product) => {
        const categoryKey = `${product.category?.slug || ''} ${product.category?.name || ''}`.toLowerCase();
        if (categoryKey.includes('dop-uslugi')) return Wind;
        if (categoryKey.includes('obrabotka')) return Shield;
        if (categoryKey.includes('shinomontazh')) return Wrench;
        return Droplets;
    };

    // Handle link click to close dropdown
    const handleLinkClick = (e: React.MouseEvent, productId: number) => {
        // Prevent default navigation if needed, though Next/Link usually handles it.
        // But if we want to ensure state clearing happens first or in parallel:
        setShowResults(false);
    };

    return (
        <div className="relative" ref={containerRef} suppressHydrationWarning>
            <form
                className={`flex items-center gap-2 h-14 max-md:h-12 rounded-full px-4 pr-2 border transition-all duration-300 ${isFocused
                    ? 'bg-[#111111] border-zinc-600 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
                    : 'bg-[#111111]/80 hover:bg-[#111111] border-zinc-800'
                    }`}
                onSubmit={handleSubmit}
                suppressHydrationWarning
            >
                <Search size={22} className="text-gray-500 flex-shrink-0 ml-1" />

                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        const val = e.target.value;
                        setQuery(val);
                        if (val.trim().length >= 1) {
                            setShowResults(true);
                            setIsLoading(true);
                        } else {
                            setShowResults(false);
                        }
                    }}
                    onFocus={() => {
                        setIsFocused(true);
                        if (query.trim().length >= 1) setShowResults(true);
                    }}
                    onBlur={() => setIsFocused(false)}
                    placeholder={placeholder}
                    className="flex-1 h-full bg-transparent border-none outline-none text-[15px] text-white placeholder:text-gray-500 font-medium"
                    suppressHydrationWarning
                />

                <AnimatePresence>
                    {query ? <motion.button
                        type="button"
                        className="w-7 h-7 rounded-full bg-[#1a1a1a] grid place-items-center cursor-pointer text-gray-300 transition-all duration-200 hover:bg-zinc-700"
                        onClick={clearSearch}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                    >
                        <X size={14} />
                    </motion.button> : null}
                </AnimatePresence>

                {isLoading && (
                    <div className="animate-spin text-primary ml-1">
                        <Loader2 size={18} />
                    </div>
                )}

                <div className="w-px h-6 bg-zinc-700 max-md:hidden" suppressHydrationWarning />

                <button
                    type="button"
                    className="w-9 h-9 rounded-lg bg-transparent grid place-items-center cursor-pointer text-gray-400 transition-all duration-200 hover:bg-[#0a0a0a]/5 hover:text-primary max-md:hidden"
                    onClick={handleVoiceSearch}
                    title="Голосовой поиск"
                    suppressHydrationWarning
                >
                    <Mic size={18} />
                </button>

                <button
                    type="button"
                    className="w-9 h-9 rounded-lg bg-transparent grid place-items-center cursor-pointer text-gray-400 transition-all duration-200 hover:bg-[#0a0a0a]/5 hover:text-primary max-md:hidden"
                    onClick={handleImageSearch}
                    title="Поиск по фото"
                    suppressHydrationWarning
                >
                    <Camera size={18} />
                </button>

                <button
                    type="submit"
                    className="h-10 px-6 bg-primary text-white rounded-full font-bold text-[14px] tracking-tight cursor-pointer transition-transform duration-300 hover:scale-105 hover:brightness-110 max-md:hidden"
                    suppressHydrationWarning
                >
                    Найти
                </button>
            </form>

            {/* Instant Search Results Dropdown */}
            <AnimatePresence>
                {showResults && query.trim().length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 right-0 mt-3 bg-[#111111]/98 backdrop-blur-xl rounded-[1.5rem] shadow-[0_24px_48px_rgba(0,0,0,0.55)] border border-zinc-700 overflow-hidden z-[100] p-2"
                    >
                        <div className="flex flex-col gap-1">
                            {isLoading ? (
                                Array.from({ length: 4 }).map((_, i) => (
                                    <div key={i} className="flex items-center gap-4 px-4 py-3 animate-pulse">
                                        <div className="w-12 h-12 bg-[#1a1a1a] rounded-xl flex-shrink-0"></div>
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 bg-[#1a1a1a] rounded w-3/4"></div>
                                            <div className="h-3 bg-[#1a1a1a]/60 rounded w-1/4"></div>
                                        </div>
                                    </div>
                                ))
                            ) : results.length > 0 ? (
                                <>
                                    {results.map((product) => (
                                        <Link
                                            key={product.id}
                                            href={`/catalog/${product.id}`}
                                            onClick={(e) => handleLinkClick(e, product.id)}
                                            className="flex items-center gap-4 px-4 py-3 hover:bg-[#0a0a0a]/5 rounded-2xl transition-all duration-200 group"
                                        >
                                            <div className="w-12 h-12 bg-[#1a1a1a] rounded-xl flex-shrink-0 border border-zinc-700 shadow-sm flex items-center justify-center text-primary">
                                                {(() => {
                                                    const ServiceIcon = getServiceIcon(product);
                                                    return <ServiceIcon size={22} strokeWidth={1.8} />;
                                                })()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-[14px] font-medium text-white leading-tight truncate group-hover:text-primary transition-colors">
                                                    {highlightMatch(product.title, debouncedQuery)}
                                                </h4>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[13px] font-bold text-white">
                                                        {product.price.toLocaleString('ru-RU')} BYN
                                                    </span>
                                                    {product.oldPrice && (
                                                        <span className="text-xs text-gray-500 line-through">
                                                            {product.oldPrice.toLocaleString('ru-RU')} BYN
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <ChevronRight size={16} className="text-gray-600 group-hover:text-primary transition-colors hover:translate-x-0.5" />
                                        </Link>
                                    ))}
                                    <button
                                        onClick={handleSubmit}
                                        className="w-full text-center py-3.5 mt-1 text-[13px] font-bold text-primary transition-all duration-200 bg-primary/5 hover:bg-red-500/10 rounded-xl"
                                    >
                                        Смотреть все результаты
                                    </button>
                                </>
                            ) : (
                                <div className="py-12 text-center flex flex-col items-center justify-center">
                                    <div className="w-14 h-14 bg-[#1a1a1a] rounded-full flex items-center justify-center mb-4 text-gray-600">
                                        <Search size={28} />
                                    </div>
                                    <p className="text-white font-bold text-[15px]">Ничего не найдено</p>
                                    <p className="text-gray-500 text-sm mt-1">Попробуйте изменить поисковый запрос</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showVoiceToast ? <motion.div
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-3 bg-gray-800 text-white py-3 px-5 rounded-lg text-sm flex items-center gap-2.5 whitespace-nowrap z-[100] shadow-lg"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <Mic size={16} />
                    Голосовой поиск скоро появится
                </motion.div> : null}
                {showImageToast ? <motion.div
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-3 bg-gray-800 text-white py-3 px-5 rounded-lg text-sm flex items-center gap-2.5 whitespace-nowrap z-[100] shadow-lg"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <Camera size={16} />
                    Поиск по фото скоро появится
                </motion.div> : null}
            </AnimatePresence>
        </div>
    );
};
