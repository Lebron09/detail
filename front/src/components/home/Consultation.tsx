'use client';

import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

export const Consultation = () => {
    return (
        <section className="py-12 lg:py-16 bg-black overflow-hidden">
            <div className="container">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">

                    <div className="relative order-2 lg:order-1">
                        <div className="relative rounded-[40px] overflow-hidden shadow-2xl bg-[#111111] border border-zinc-800 aspect-[4/3] group cursor-pointer ring-1 ring-primary/10">
                            <Image
                                src="/assets/consultation-image.png"
                                alt="Detailing consultation"
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />

                            { }
                            <div className="absolute bottom-8 left-8 right-8 bg-[#0a0a0a]/95 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-zinc-700/80 transform transition-all duration-500 group-hover:-translate-y-2">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/30">
                                        ?
                                    </div>
                                    <div>
                                        <p className="font-bold text-white">Нужна помощь?</p>
                                        <p className="text-sm text-gray-400">Наши эксперты онлайн</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col order-1 lg:order-2">
                        <div className="flex items-center gap-2 mb-6">
                            <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                            <span className="text-warning font-bold tracking-widest uppercase text-xs">Сервис</span>
                        </div>

                        <h2 className="text-4xl md:text-5xl font-bold font-heading mb-6 leading-tight text-white">
                            Не знаете, что <br />
                            <span className="text-primary">выбрать?</span>
                        </h2>

                        <p className="text-gray-400 text-lg leading-relaxed mb-10 max-w-lg">
                            Оставьте заявку на бесплатную консультацию. Подберем оптимальный пакет детейлинг-услуг под состояние авто, бюджет и ваши пожелания.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={() => document.getElementById('question-form')?.scrollIntoView({ behavior: 'smooth' })}
                                className="h-14 px-8 rounded-full bg-primary text-white font-bold hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30 transition-all flex items-center justify-center gap-2"
                            >
                                Получить консультацию
                            </button>

                            <Link
                                href="/contacts"
                                className="h-14 px-8 rounded-full border border-zinc-600 text-white font-bold hover:bg-[#1a1a1a] hover:border-primary/40 transition-all flex items-center justify-center gap-2"
                            >
                                Контакты
                            </Link>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};
