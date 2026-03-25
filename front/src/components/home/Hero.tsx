'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronRight, ChevronLeft, Grid, Tag } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import Image from 'next/image';
import { Promo } from '@/lib/api/settings';
import { categories as staticCategories } from '@/data/categories';
import { CatalogDownloadModal } from './CatalogDownloadModal';
import { getCategories } from '@/lib/api/categories';

interface HeroProps {
    promos?: Promo[];
    rawCategories?: any[];
}

interface DisplayPromo {
    id: string | number;
    title: string;
    description: string;
    image: string;
    link: string;
    gradient?: string;
    badge?: string;
    imagePositionX?: number;
    imagePositionY?: number;
    buttonText?: string;
}

// mobileCategories removed in favor of single source of truth from src/data/categories.ts

export const Hero = ({ promos = [], rawCategories = [] }: HeroProps) => {
    const [currentPromo, setCurrentPromo] = useState(0);
    const [downloadModalOpen, setDownloadModalOpen] = useState(false);
    const [selectedCatalog, setSelectedCatalog] = useState('');

    // Вычисляем категории синхронно на основе пропсов (если они переданы), иначе используем статические моки
    const displayCats = React.useMemo(() => {
        if (!rawCategories || rawCategories.length === 0) return staticCategories;

        return rawCategories.map(dbCat => {
            const staticCat = staticCategories.find(sc => sc.id === dbCat.slug || sc.label === dbCat.name);
            const IconComponent = dbCat.icon ? require('lucide-react')[dbCat.icon] : null;

            return {
                ...dbCat,
                id: dbCat.slug,
                label: dbCat.name,
                href: `/catalog/${dbCat.slug}`,
                icon: IconComponent || staticCat?.icon || Tag,
                featured: staticCat?.featured || [],
                subcategories: staticCat?.subcategories || []
            };
        });
    }, [rawCategories]);

    const openCatalogForm = (title: string) => {
        setSelectedCatalog(title);
        setDownloadModalOpen(true);
    };

    const defaultPromos: DisplayPromo[] = [
        {
            id: '1',
            badge: 'Хит услуги',
            title: 'Комплексный детейлинг кузова',
            description: 'Глубокая мойка, очистка, полировка и защитное покрытие. Вернем блеск и защитим лакокрасочное покрытие.',
            buttonText: 'Подробнее',
            image: '/assets/1.png',
            link: '/catalog/polishing',
            gradient: 'from-red-950 to-red-700'
        },
        {
            id: '2',
            badge: 'Популярно',
            title: 'Химчистка салона',
            description: 'Полная очистка салона: сиденья, потолок, пластик и багажник. Удаляем запахи и сложные загрязнения.',
            buttonText: 'Подробнее',
            image: '/assets/2.png',
            link: '/catalog/interior',
            gradient: 'from-blue-900 to-blue-600'
        },
        {
            id: '3',
            badge: 'Премиум',
            title: 'Керамика и защитные покрытия',
            description: 'Долговременная защита кузова от реагентов, ультрафиолета и мелких царапин. Гидрофобный эффект и глубокий блеск.',
            buttonText: 'Подробнее',
            image: '/assets/3.png',
            link: '/catalog/protection',
            gradient: 'from-emerald-900 to-emerald-600'
        }
    ];

    const displayPromos: DisplayPromo[] = promos.length > 0 ? promos : defaultPromos;

    // Auto-rotate promos
    useEffect(() => {
        if (displayPromos.length <= 1) return;
        const interval = setInterval(() => {
            setCurrentPromo((prev) => (prev + 1) % displayPromos.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [displayPromos.length]);

    const nextPromo = () => setCurrentPromo((prev) => (prev + 1) % displayPromos.length);
    const prevPromo = () => setCurrentPromo((prev) => (prev - 1 + displayPromos.length) % displayPromos.length);

    // Swipe logic
    const swipeConfidenceThreshold = 10000;
    const swipePower = (offset: number, velocity: number) => {
        return Math.abs(offset) * velocity;
    };

    const paginate = (newDirection: number) => {
        if (newDirection > 0) {
            nextPromo();
        } else {
            prevPromo();
        }
    };

    return (
        <section className="w-full md:max-w-[1440px] md:mx-auto md:px-6 py-0 md:py-6">
            <h1 className="sr-only">Perfect Look — детейлинг и мойка в Минске</h1>
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-0 md:gap-6" suppressHydrationWarning>
                {/* Sidebar - Desktop Only */}
                <div className="hidden lg:flex flex-col gap-2 bg-[#111111] rounded-2xl p-3 border border-zinc-800 shadow-lg shadow-black/30 h-full max-h-[500px]" suppressHydrationWarning>
                    {displayCats.slice(0, 8).map((category) => (
                        <Link
                            key={category.id}
                            href={category.href}
                            className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-[#0a0a0a]/5 transition-colors group"
                        >
                            <div className="flex items-center gap-3 text-gray-300 group-hover:text-primary transition-colors">
                                <category.icon size={20} className={category.isPopular ? "text-rose-400 group-hover:text-rose-300 transition-colors" : "text-gray-500 group-hover:text-primary transition-colors"} />
                                <span className={`font-medium text-sm ${category.isPopular ? 'text-zinc-50 font-bold' : ''}`}>{category.label}</span>
                                {category.isPopular && <span className="ml-1 flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>}
                            </div>
                            <ChevronRight size={16} className="text-gray-600 group-hover:text-primary opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                        </Link>
                    ))}
                    <div className="mt-auto pt-2 border-t border-zinc-800">
                        <Link href="/catalog" className="flex items-center justify-center gap-2 text-primary font-bold text-sm py-2 hover:bg-red-500/10 rounded-xl transition-colors">
                            Все категории <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex flex-col gap-4 md:gap-6">
                    {/* Mobile Categories (Horizontal Scroll) - Visible only on mobile/tablet */}
                    <div className="lg:hidden px-4 pt-4 overflow-x-auto pb-2 scrollbar-hide flex gap-3 md:gap-4 snap-x">
                        {displayCats.slice(0, 8).map((cat) => (
                            <Link
                                key={cat.id}
                                href={cat.href}
                                className="flex flex-col items-center gap-2 min-w-[112px] snap-start relative"
                            >
                                {cat.isPopular && <span className="absolute top-0 right-4 flex h-3 w-3 rounded-full bg-primary ring-2 ring-zinc-950 z-10"></span>}
                                <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-sm ${cat.isPopular ? 'bg-red-950/50 border-red-900/60 text-rose-400' : 'bg-[#111111] border-zinc-800 text-primary'}`}>
                                    <cat.icon size={32} />
                                </div>
                                <span className={`text-xs text-center leading-tight max-w-[112px] break-words ${cat.isPopular ? 'font-bold text-white' : 'font-semibold text-gray-400'}`}>
                                    {cat.label}
                                </span>
                            </Link>
                        ))}
                        <Link
                            href="/catalog"
                            className="flex flex-col items-center gap-2 min-w-[112px] snap-start"
                        >
                            <div className="w-20 h-20 rounded-full bg-primary/5 border border-primary/10 flex items-center justify-center text-primary">
                                <Grid size={32} />
                            </div>
                            <span className="text-xs font-semibold text-center text-gray-400">Все</span>
                        </Link>
                    </div>

                    {/* Slider */}
                    <div className="relative h-[450px] md:h-[400px] lg:h-[500px] md:rounded-3xl overflow-hidden shadow-none md:shadow-lg group touch-pan-y">
                        <AnimatePresence initial={false} custom={currentPromo}>
                            <motion.div
                                key={currentPromo}
                                className={`absolute inset-0 w-full h-full bg-gradient-to-b md:bg-gradient-to-r ${displayPromos[currentPromo].gradient || 'from-gray-900 to-black'}`}
                                initial={{ opacity: 0, scale: 1.05 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.8, ease: "easeInOut" }}
                                drag="x"
                                dragConstraints={{ left: 0, right: 0 }}
                                dragElastic={1}
                                onDragEnd={(e, { offset, velocity }) => {
                                    const swipe = swipePower(offset.x, velocity.x);

                                    if (swipe < -swipeConfidenceThreshold) {
                                        paginate(1);
                                    } else if (swipe > swipeConfidenceThreshold) {
                                        paginate(-1);
                                    }
                                }}
                            >
                                {/* Background Image if available */}
                                {displayPromos[currentPromo].image && (
                                    <Image
                                        src={displayPromos[currentPromo].image}
                                        alt={displayPromos[currentPromo].title}
                                        fill
                                        style={{ objectPosition: `${displayPromos[currentPromo].imagePositionX ?? 80}% ${displayPromos[currentPromo].imagePositionY ?? 50}%` }}
                                        className="object-cover opacity-100 pointer-events-none"
                                        priority
                                    />
                                )}
                                {/* Mobile-optimized overlay: darker at bottom/left for text readability */}
                                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/60 via-black/20 to-transparent pointer-events-none" />
                            </motion.div>
                        </AnimatePresence>

                        <div className="absolute inset-0 p-6 md:p-16 flex flex-col justify-end md:justify-center items-start text-white z-10 max-w-2xl pb-12 md:pb-16 pointer-events-none">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentPromo}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.5 }}
                                    className="pointer-events-auto"
                                >
                                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#0a0a0a]/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider mb-4">
                                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                        {displayPromos[currentPromo].badge || 'Хит продаж'}
                                    </div>
                                    <h2 className="font-heading font-black text-4xl md:text-5xl lg:text-6xl mb-3 md:mb-6 leading-tight">
                                        {displayPromos[currentPromo].title}
                                    </h2>
                                    <p className="text-base md:text-xl text-white/90 mb-6 md:mb-8 max-w-lg leading-relaxed line-clamp-3 md:line-clamp-none">
                                        {displayPromos[currentPromo].description}
                                    </p>
                                    <Button href={displayPromos[currentPromo].link || '#'} variant="white" className="w-full md:w-auto h-14 px-8 font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all text-lg border-none">
                                        {displayPromos[currentPromo].buttonText || 'Выбрать сейчас'}
                                    </Button>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Navigation Arrows - Hidden on Mobile */}
                        <div className="hidden md:flex absolute bottom-6 right-6 gap-3 z-20">
                            <button onClick={prevPromo} className="w-10 h-10 rounded-full bg-[#0a0a0a]/10 hover:bg-[#0a0a0a]/20 backdrop-blur-md flex items-center justify-center text-white transition-all hover:scale-110">
                                <ChevronLeft size={20} />
                            </button>
                            <button onClick={nextPromo} className="w-10 h-10 rounded-full bg-[#0a0a0a]/10 hover:bg-[#0a0a0a]/20 backdrop-blur-md flex items-center justify-center text-white transition-all hover:scale-110">
                                <ChevronRight size={20} />
                            </button>
                        </div>

                        {/* Pagination Dots */}
                        <div className="absolute bottom-4 md:bottom-6 left-0 right-0 md:left-8 md:right-auto flex justify-center md:justify-start gap-2 z-20">
                            {displayPromos.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setCurrentPromo(index)}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${index === currentPromo ? 'w-8 bg-[#0a0a0a]' : 'w-2 bg-[#0a0a0a]/40 hover:bg-[#0a0a0a]/60'}`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Catalog Blocks (Desktop & Mobile) */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                        {/* Block 1 */}
                        <a href="https://drive.google.com/drive/folders/1YEOGM78GxDzimjhtJroYIVMdQB8Lg1QK?usp=drive_link" target="_blank" rel="noopener noreferrer" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-950 p-4 md:p-6 border border-red-900/40 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col h-full min-h-[160px] cursor-pointer">
                            <h3 className="font-bold text-sm md:text-lg text-white group-hover:text-primary transition-colors leading-tight mb-2">
                                Каталог услуг
                            </h3>
                            <p className="text-[10px] md:text-xs text-gray-500 mb-4 flex-grow leading-tight">
                                PDF-каталог детейлинг-услуг с примерами работ и ценами
                            </p>
                            <button
                                className="w-full py-2.5 px-4 rounded-xl bg-red-500/10 text-primary border border-primary/40 font-bold text-xs md:text-sm hover:bg-primary hover:text-white transition-colors mt-auto shadow-sm"
                            >
                                Скачать
                            </button>
                        </a>
                        {/* Block 2 */}
                        <a href="https://drive.google.com/drive/folders/1RtJqCFFhrifGm7LIuyqjKKNgoHUaApoL?usp=sharing" target="_blank" rel="noopener noreferrer" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-900 to-black p-4 md:p-6 border border-zinc-800 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col h-full min-h-[160px] cursor-pointer">
                            <h3 className="font-bold text-sm md:text-lg text-white group-hover:text-primary transition-colors leading-tight mb-2">
                                Полировка кузова
                            </h3>
                            <p className="text-[10px] md:text-xs text-gray-500 mb-4 flex-grow leading-tight">
                                Этапы полировки, варианты защиты и цены
                            </p>
                            <button
                                className="w-full py-2.5 px-4 rounded-xl bg-red-500/10 text-primary border border-primary/40 font-bold text-xs md:text-sm hover:bg-primary hover:text-white transition-colors mt-auto shadow-sm"
                            >
                                Скачать
                            </button>
                        </a>
                        {/* Block 3 */}
                        <a href="https://drive.google.com/drive/folders/1srhIxR2xjfsxhvtQ23vx605e90Ypov8-?usp=sharing" target="_blank" rel="noopener noreferrer" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-950/40 to-zinc-950 p-4 md:p-6 border border-red-900/30 hover:border-primary/45 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col h-full min-h-[160px] cursor-pointer">
                            <h3 className="font-bold text-sm md:text-lg text-white group-hover:text-primary transition-colors leading-tight mb-2">
                                Химчистка салона
                            </h3>
                            <p className="text-[10px] md:text-xs text-gray-500 mb-4 flex-grow leading-tight">
                                Пакеты химчистки и восстановление интерьера
                            </p>
                            <button
                                className="w-full py-2.5 px-4 rounded-xl bg-red-500/10 text-primary border border-primary/40 font-bold text-xs md:text-sm hover:bg-primary hover:text-white transition-colors mt-auto shadow-sm"
                            >
                                Скачать
                            </button>
                        </a>
                        {/* Block 4 */}
                        <Link href="/catalog" className="group relative overflow-hidden rounded-2xl bg-[#111111] p-4 md:p-6 border border-zinc-800 hover:border-primary hover:bg-[#111111]/80 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 flex flex-col items-center justify-center text-center h-full min-h-[160px]">
                            <h3 className="font-bold text-sm md:text-lg text-white group-hover:text-primary transition-colors leading-tight mb-3">
                                Все категории
                            </h3>
                            <div className="w-12 h-12 rounded-full bg-[#1a1a1a] flex items-center justify-center text-gray-500 group-hover:text-primary group-hover:bg-primary/15 transition-colors shadow-sm border border-zinc-700">
                                <ArrowRight size={24} />
                            </div>
                        </Link>
                    </div>

                    <CatalogDownloadModal
                        isOpen={downloadModalOpen}
                        onClose={() => setDownloadModalOpen(false)}
                        catalogTitle={selectedCatalog}
                    />
                </div>
            </div>
        </section>
    );
};
