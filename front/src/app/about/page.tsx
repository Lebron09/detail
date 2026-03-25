'use client';

import { motion } from 'framer-motion';
import { Users, Globe, Shield, Zap, Award, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

const stats = [
    { value: '500+', label: 'Обслуженных авто' },
    { value: '1000+', label: 'Довольных клиентов' },
    { value: '100%', label: 'Оригинальная продукция' },
];

const values = [
    {
        icon: Shield,
        title: 'Надежность',
        desc: 'Работаем по четкому регламенту. Каждая услуга выполняется по стандарту качества.',
        className: 'md:col-span-2 bg-[#111111] border border-zinc-800',
    },
    {
        icon: Zap,
        title: 'Скорость',
        desc: 'Оперативно принимаем в работу и соблюдаем сроки выдачи автомобиля.',
        className: 'bg-primary text-white border-0',
        iconClassName: 'text-white',
    },
    {
        icon: Users,
        title: 'Клиентоориентированность',
        desc: 'Персональный подход. На связи с 9:00 до 21:00.',
        className: 'bg-[#0a0a0a] border border-zinc-800',
    },
    {
        icon: Globe,
        title: 'Инновации',
        desc: 'Используем современные детейлинг-технологии и профессиональные защитные составы.',
        className: 'md:col-span-2 bg-gray-900 text-white border-0',
        iconClassName: 'text-primary',
    },
];

export default function AboutPage() {
    return (
        <main className="min-h-screen pt-20 md:pt-28 pb-24 bg-black">
            <div className="container px-4 sm:px-6 lg:px-8">
                <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'О нас' }]} />

                {/* Hero */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20 mt-8 mb-24"
                >
                    <div className="flex-1 order-2 lg:order-1">
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 text-primary font-bold text-sm uppercase tracking-widest mb-6">
                            О компании
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-heading text-white mb-6 leading-tight">
                            Detailing <span className="text-primary">Studio</span> – идеальный вид вашего авто
                        </h1>
                        <p className="text-lg sm:text-xl text-gray-500 leading-relaxed mb-8 max-w-xl">
                            Мы не просто оказываем услуги. Создаем комплексный уход для тех, кто ценит чистоту, защиту и премиальный сервис для своего автомобиля.
                        </p>
                        <div className="flex flex-wrap gap-8">
                            {stats.map((stat, i) => (
                                <div key={stat.label}>
                                    <div className="text-2xl sm:text-3xl font-black text-white mb-1">{stat.value}</div>
                                    <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex-1 order-1 lg:order-2 w-full max-w-lg">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="relative aspect-[3/4] rounded-[32px] overflow-hidden border border-zinc-800 shadow-2xl bg-[#0a0a0a]"
                        >
                            <Image
                                src="/assets/about-certificate.png"
                                alt="Свидетельство о регистрации Detailing Studio"
                                fill
                                className="object-contain p-4 md:p-8"
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                priority
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent pointer-events-none" />
                            <div className="absolute bottom-4 left-4 right-4 flex gap-4 p-4 bg-[#0a0a0a]/95 backdrop-blur-sm rounded-2xl border border-zinc-800 shadow-sm">
                                <Award className="text-primary flex-shrink-0" size={28} />
                                <div>
                                    <div className="font-bold text-white text-sm">Официальная компания</div>
                                    <div className="text-xs text-gray-500">Работаем прозрачно и надежно</div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* Values */}
                <section className="mb-24">
                    <h2 className="text-2xl sm:text-3xl font-black font-heading text-center text-white mb-12">
                        Наши ценности
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {values.map((item, i) => (
                            <ValueCard key={item.title} {...item} index={i} />
                        ))}
                    </div>
                </section>

                {/* CTA */}
                <motion.section
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="relative rounded-[32px] sm:rounded-[40px] overflow-hidden bg-primary px-6 sm:px-8 py-16 sm:py-20 text-center"
                >
                    <div className="absolute inset-0 bg-[url('/assets/grid-pattern.svg')] opacity-10" />
                    <div className="relative z-10 max-w-2xl mx-auto">
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black font-heading text-white mb-4">
                            Готовы обновить внешний вид авто?
                        </h2>
                        <p className="text-base sm:text-lg text-white/90 mb-8">
                            Выберите услугу, которая сохранит кузов и салон в идеальном состоянии.
                        </p>
                        <Link
                            href="/catalog"
                            className="inline-flex h-14 px-10 items-center justify-center gap-2 bg-[#0a0a0a] text-primary font-bold text-base rounded-full hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all group"
                        >
                            Перейти к услугам
                            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </motion.section>
            </div>
        </main>
    );
}

interface ValueCardProps {
    icon: React.ElementType;
    title: string;
    desc: string;
    className?: string;
    iconClassName?: string;
    index: number;
}

function ValueCard({ icon: Icon, title, desc, className = '', iconClassName = 'text-primary', index }: ValueCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            whileHover={{ y: -4 }}
            className={`p-6 sm:p-8 rounded-[24px] sm:rounded-[32px] flex flex-col justify-between min-h-[220px] transition-shadow hover:shadow-lg ${className}`}
        >
            <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-5 ${
                    iconClassName.includes('text-white') ? 'bg-[#0a0a0a]/20' : 'bg-red-500/10'
                }`}
            >
                <Icon size={28} className={iconClassName} />
            </div>
            <div>
                <h3 className="text-xl sm:text-2xl font-bold font-heading mb-2">{title}</h3>
                <p className="text-sm sm:text-base opacity-80 leading-relaxed">{desc}</p>
            </div>
        </motion.div>
    );
}
