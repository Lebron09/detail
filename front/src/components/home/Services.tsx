'use client';

import Image from 'next/image';
import React from 'react';
import { Button } from '@/components/ui/Button';

const services = [
    { id: 1, title: 'Подобрать ноутбук или компьютер', image: '/assets/card-laptop.png', wide: false },
    { id: 2, title: 'Подобрать технику для кухни', image: '/assets/card-kitchen.png', wide: false },
    { id: 3, title: 'Подобрать электротранспорт или квадроцикл', image: '/assets/card-electro.png', wide: true },
    { id: 4, title: 'Помочь выбрать подарок', image: '/assets/card-gift.png', wide: true },
    { id: 5, title: 'Подобрать идеальный смартфон', image: '/assets/card-smartphone.png', wide: false },
    { id: 6, title: 'Подобрать телевизор', image: '/assets/card-tv.png', wide: false }
];

export const Services = () => {
    return (
        <section className="py-20 max-w-[1320px] mx-auto px-10 max-lg:px-6 max-md:px-4 max-lg:py-[60px] max-md:py-10">
            {}
            <div className="flex items-center gap-10 mb-12 bg-primary rounded-[40px] p-12 max-lg:flex-col max-lg:text-center max-lg:p-10 max-md:p-6 relative overflow-hidden before:content-[''] before:absolute before:inset-0 before:bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.15)_0%,transparent_60%)] before:pointer-events-none">
                <div className="flex-1 z-[1]">
                    <h2 className="text-[40px] max-md:text-2xl font-extrabold text-white mb-5 font-sofia uppercase leading-tight">
                        Профессиональная консультация
                    </h2>
                    <p className="text-lg max-md:text-base text-white/90 leading-relaxed font-work max-w-[500px] max-lg:mx-auto">
                        Мы следим за рынком, знаем современные модели до мелочей и поможем выбрать технику, которая подходит под ваши нужды и бюджет.
                    </p>
                </div>
                <div className="relative w-[300px] h-[300px] max-lg:w-[250px] max-lg:h-[250px] max-md:w-[200px] max-md:h-[200px] flex-shrink-0">
                    <Image
                        src="/assets/consultation-woman.png"
                        alt="Консультация"
                        fill
                        className="object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.15)]"
                    />
                </div>
            </div>

            {}
            <div className="grid grid-cols-4 max-lg:grid-cols-2 max-md:grid-cols-1 gap-5">
                {services.map((service) => (
                    <div
                        key={service.id}
                        className={`relative rounded-[30px] overflow-hidden min-h-[220px] bg-gray-800 ${service.wide ? 'col-span-2 max-md:col-span-1' : ''}`}
                    >
                        <div className="absolute inset-0">
                            <Image
                                src={service.image}
                                alt={service.title}
                                fill
                                className="object-cover"
                            />
                            <div className="absolute inset-0 bg-black/20 mix-blend-overlay" />
                        </div>
                        <div className="absolute bottom-5 left-5 right-5 z-[2]">
                            <h3 className="text-lg max-md:text-base font-semibold text-white font-work leading-snug mb-3">
                                {service.title}
                            </h3>
                            <button className="py-2.5 px-6 bg-[#f47333] rounded-[20px] border-none font-bold text-sm text-white uppercase cursor-pointer transition-colors duration-200 hover:bg-[#e55a00]">
                                Подобрать
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {}
            <div className="flex justify-center mt-10">
                <Button className="py-4 px-12 text-base">
                    Получить консультацию
                </Button>
            </div>
        </section>
    );
};
