'use client';

import { motion, useInView } from 'framer-motion';
import { Star, Quote, CheckCircle } from 'lucide-react';
import React, { useRef } from 'react';

const reviews = [
    {
        id: 1,
        author: 'Алексей М.',
        text: 'Делал полировку и керамику. Машина выглядит как новая, глубокий блеск держится уже несколько месяцев.',
        avatar: '/assets/reviews/1.png',
        date: '12.01.2025',
        verified: true,
    },
    {
        id: 2,
        author: 'Мария К.',
        text: 'Заказывала химчистку салона после зимы. Убрали пятна и запахи, салон стал заметно свежее.',
        avatar: '/assets/reviews/2.png',
        date: '10.01.2025',
        verified: true,
    },
    {
        id: 3,
        author: 'Дмитрий В.',
        text: 'Оклеили зоны риска пленкой. Сделали аккуратно и в срок, подробно объяснили как ухаживать дальше.',
        avatar: '/assets/reviews/3.png',
        date: '05.01.2025',
        verified: true,
    }
];

export const Reviews = () => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
        <section className="py-12 lg:py-16 bg-black overflow-hidden" ref={ref}>
            <div className="container">
                <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                            <span className="text-primary font-bold tracking-widest uppercase text-xs">Отзывы</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-white font-heading tracking-tight m-0 leading-tight">
                            Что говорят клиенты
                        </h2>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {reviews.map((review, index) => (
                        <motion.div
                            key={review.id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="bg-[#111111]/90 p-8 rounded-[24px] shadow-lg shadow-black/30 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col gap-6 group border border-zinc-800 hover:border-primary/25"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-[#1a1a1a] relative overflow-hidden ring-1 ring-primary/20">
                                        { }
                                        <div className="absolute inset-0 flex items-center justify-center bg-zinc-700 text-gray-200 font-bold">
                                            {review.author[0]}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="font-bold text-white flex items-center gap-1.5">
                                            {review.author}
                                            {review.verified ? <CheckCircle size={14} className="text-primary" /> : null}
                                        </div>
                                        <div className="text-xs text-gray-500">{review.date}</div>
                                    </div>
                                </div>
                                <Quote size={24} className="text-zinc-700 group-hover:text-primary/40 transition-colors" />
                            </div>

                            <p className="text-gray-400 leading-relaxed">
                                {review.text}
                            </p>

                            <div className="flex gap-1 mt-auto pt-4 border-t border-zinc-800">
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <Star key={s} size={16} className="fill-warning text-warning" />
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
