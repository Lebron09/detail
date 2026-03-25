'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import React, { useRef, useState, useEffect } from 'react';

const categories = [
    { id: 1, title: 'Мотоблоки', image: '/assets/categories/motoblock.png', slug: 'motoblocks', color: '#E8F5E9' },
    { id: 2, title: 'Смартфоны', image: '/assets/card-smartphone.png', slug: 'smartphones', color: '#E3F2FD' },
    { id: 3, title: 'Ноутбуки', image: '/assets/card-laptop.png', slug: 'laptops', color: '#FFF3E0' },
    { id: 4, title: 'Телевизоры', image: '/assets/card-tv.png', slug: 'tv', color: '#FCE4EC' },
    { id: 5, title: 'Планшеты', image: '/assets/categories/tablets.jpg', slug: 'tablets', color: '#F3E5F5' },
    { id: 6, title: 'Кофемашины', image: '/assets/categories/coffee.jpg', slug: 'coffee-machines', color: '#E0F7FA' },
    { id: 7, title: 'Мониторы', image: '/assets/categories/monitors.jpg', slug: 'monitors', color: '#FFF9C4' },
    { id: 8, title: 'Электротранспорт', image: '/assets/categories/electric.jpg', slug: 'electric-transport', color: '#E8EAF6' },
];

export const Catalog = () => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);
    const [activeIndex, setActiveIndex] = useState(0);

    const checkScroll = () => {
        if (scrollRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
            setCanScrollLeft(scrollLeft > 10);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
            const cardWidth = 280 + 24;
            setActiveIndex(Math.round(scrollLeft / cardWidth));
        }
    };

    useEffect(() => {
        checkScroll();
        const ref = scrollRef.current;
        if (ref) {
            ref.addEventListener('scroll', checkScroll);
            return () => ref.removeEventListener('scroll', checkScroll);
        }
    }, []);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const cardWidth = 280 + 24;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -cardWidth : cardWidth,
                behavior: 'smooth'
            });
        }
    };

    const scrollToIndex = (index: number) => {
        if (scrollRef.current) {
            const cardWidth = 280 + 24;
            scrollRef.current.scrollTo({
                left: index * cardWidth,
                behavior: 'smooth'
            });
        }
    };

    return (
        <section className="py-20 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-gradient-to-br from-white via-[#FFF9F5] to-white rounded-[60px] p-[60px] max-md:p-6 shadow-[0_10px_40px_rgba(0,0,0,0.03)] relative overflow-hidden">
                <div className="flex justify-between items-center mb-10">
                    <h2 className="text-[40px] max-md:text-2xl font-extrabold text-white font-sofia uppercase">
                        КАТАЛОГ
                    </h2>
                    <Link href="/catalog" className="flex items-center gap-2 text-primary font-semibold hover:gap-4 transition-all duration-300">
                        Смотреть все
                        <ArrowRight size={20} />
                    </Link>
                </div>

                <div className="relative">
                    <button
                        className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 rounded-full bg-[#0a0a0a] shadow-lg flex items-center justify-center transition-all duration-200 ${!canScrollLeft ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary hover:text-white'}`}
                        onClick={() => scroll('left')}
                        disabled={!canScrollLeft}
                    >
                        <ArrowLeft size={24} />
                    </button>

                    <div
                        ref={scrollRef}
                        className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 scroll-smooth"
                        style={{ scrollSnapType: 'x mandatory' }}
                    >
                        {categories.map((category, index) => (
                            <Link href={`/catalog?category=${category.slug}`} key={category.id}>
                                <motion.div
                                    className="flex-shrink-0 w-[280px] h-[350px] rounded-3xl overflow-hidden relative cursor-pointer group"
                                    style={{ backgroundColor: category.color, scrollSnapAlign: 'start' }}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <Image
                                        src={category.image}
                                        alt={category.title}
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                    <h5 className="absolute bottom-6 left-6 text-xl font-bold text-white drop-shadow-lg">
                                        {category.title}
                                    </h5>
                                    <span className="absolute bottom-6 right-6 py-2 px-4 bg-[#0a0a0a]/90 backdrop-blur-sm rounded-full text-sm font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        Посмотреть
                                    </span>
                                </motion.div>
                            </Link>
                        ))}
                    </div>

                    <button
                        className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 rounded-full bg-[#0a0a0a] shadow-lg flex items-center justify-center transition-all duration-200 ${!canScrollRight ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary hover:text-white'}`}
                        onClick={() => scroll('right')}
                        disabled={!canScrollRight}
                    >
                        <ArrowRight size={24} />
                    </button>
                </div>

                <div className="flex justify-center gap-2 mt-6">
                    {categories.map((category, index) => (
                        <button
                            key={category.id}
                            className={`w-2.5 h-2.5 rounded-full transition-all duration-200 ${activeIndex === index ? 'bg-primary w-8' : 'bg-gray-300 hover:bg-gray-400'}`}
                            onClick={() => scrollToIndex(index)}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};
