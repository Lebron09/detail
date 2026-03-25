'use client';

import { ArrowRight, Award, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

const stats = [
    { label: 'Довольных клиентов', value: '1000+' },
    { label: 'Обслуженных авто', value: '500+' },
];

export const About = () => {
    return (
        <section className="py-12 lg:py-16 bg-black overflow-hidden">
            <div className="container px-4 sm:px-6 lg:px-8">
                <div className="bg-[#0F172A] rounded-[32px] md:rounded-[48px] p-6 md:p-16 lg:p-20 relative overflow-hidden text-white">
                    {/* Background Effects */}
                    <div className="absolute top-0 right-0 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-red-500/20 rounded-full blur-[60px] md:blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-[200px] md:w-[400px] h-[200px] md:h-[400px] bg-blue-500/10 rounded-full blur-[40px] md:blur-[80px] translate-y-1/2 -translate-x-1/2 pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row gap-10 lg:gap-24 items-center">
                        {/* Text Content */}
                        <div className="flex-1 space-y-6 md:space-y-8">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0a0a0a]/10 border border-white/10 backdrop-blur-sm">
                                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                                <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-white">О детейлинг-центре</span>
                            </div>

                            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold font-heading text-white leading-[1.1]">
                                Детейлинг, который <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-primary to-red-600">
                                    сохраняет ваш автомобиль
                                </span>
                            </h2>

                            <p className="text-base md:text-lg text-gray-400 leading-relaxed max-w-xl">
                                Мы не просто оказываем услуги. Мы создаем стандарт ухода за автомобилем, где важна каждая деталь.
                                Работаем только с профессиональными материалами и проверенными технологиями.
                            </p>

                            <div className="grid grid-cols-2 gap-3 md:gap-6 pt-2 md:pt-4">
                                <div className="flex flex-col gap-2 p-4 bg-[#0a0a0a]/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                                    <Award className="text-primary mb-1 md:mb-2" size={24} />
                                    <h4 className="font-bold text-white text-sm md:text-base">Гарантия результата</h4>
                                    <p className="text-xs md:text-sm text-gray-400">Профессиональные составы и контроль качества</p>
                                </div>
                                <div className="flex flex-col gap-2 p-4 bg-[#0a0a0a]/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                                    <Users className="text-primary mb-1 md:mb-2" size={24} />
                                    <h4 className="font-bold text-white text-sm md:text-base">Команда мастеров</h4>
                                    <p className="text-xs md:text-sm text-gray-400">Подберем пакет услуг под ваш автомобиль</p>
                                </div>
                            </div>

                            <div className="pt-2 md:pt-4">
                                <Link
                                    href="/about"
                                    className="w-full sm:w-auto inline-flex items-center justify-center h-12 md:h-14 px-8 rounded-full bg-primary text-white font-bold hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/35 transition-all duration-300 shadow-lg shadow-primary/25 group text-sm md:text-base border border-red-500/30"
                                >
                                    Узнать больше
                                    <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={18} />
                                </Link>
                            </div>
                        </div>

                        {/* Image / Visuals */}
                        <div className="flex-1 w-full relative">
                            <div className="relative aspect-[4/3] lg:aspect-square rounded-[32px] md:rounded-[40px] overflow-hidden bg-gray-800 shadow-2xl">
                                {/* Main Image */}
                                <Image
                                    src="/assets/logo-perfect-look.png"
                                    alt="Detailing Studio Logo"
                                    fill
                                    className="object-contain p-8"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                                {/* Floating Stats Card */}
                                <div className="absolute bottom-6 left-6 right-6 bg-[#0a0a0a]/10 backdrop-blur-md p-6 rounded-3xl border border-white/20">
                                    <div className="grid grid-cols-2 gap-4 divide-x divide-white/20">
                                        {stats.map((stat) => (
                                            <div key={stat.label} className="text-center px-2 first:pl-0">
                                                <div className="text-2xl md:text-3xl font-bold text-white mb-1">{stat.value}</div>
                                                <div className="text-[10px] md:text-xs font-medium text-gray-300 uppercase tracking-wide">{stat.label}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
