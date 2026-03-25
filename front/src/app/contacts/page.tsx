'use client';

import { MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-react';
import React from 'react';
import { CONTACT_INFO } from '@/constants';

export default function ContactsPage() {
    const digits = CONTACT_INFO.phoneRaw.replace(/\D/g, '');
    const items: Array<{
        icon: typeof MapPin;
        label: string;
        value: string;
        href?: string;
    }> = [
        { icon: MapPin, label: 'Адрес', value: CONTACT_INFO.address },
        { icon: Phone, label: 'Телефон', value: CONTACT_INFO.phone, href: `tel:+${digits}` },
        { icon: Mail, label: 'Email', value: CONTACT_INFO.email, href: `mailto:${CONTACT_INFO.email}` },
        {
            icon: Clock,
            label: 'Время работы',
            value: 'Ежедневно — уточняйте график на Яндекс.Картах или по телефону',
        },
    ];

    return (
        <main className="min-h-screen bg-black max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
            <h1 className="text-4xl font-black text-white font-montserrat uppercase mb-4 tracking-tight">Контакты</h1>
            <p className="text-text-secondary mb-12 max-w-2xl">
                Perfect Look Service & Wash — мойка, детейлинг и шиномонтаж в Минске.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                <section className="bg-surface rounded-3xl p-8 lg:p-10 border border-border shadow-lg shadow-black/20">
                    <h2 className="text-2xl font-bold text-white mb-8 font-montserrat">Свяжитесь с нами</h2>
                    <div className="flex flex-col gap-8">
                        {items.map((item) => (
                            <div key={item.label} className="flex items-start gap-5">
                                <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-primary flex-shrink-0 ring-1 ring-primary/15">
                                    <item.icon size={24} strokeWidth={1.5} />
                                </div>
                                <div>
                                    <span className="text-text-muted text-xs font-bold uppercase tracking-wider block mb-1">{item.label}</span>
                                    {item.href ? (
                                        <a href={item.href} className="text-lg font-medium text-white hover:text-primary transition-colors">
                                            {item.value}
                                        </a>
                                    ) : (
                                        <span className="text-lg font-medium text-white">{item.value}</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <a
                        href={CONTACT_INFO.mapsYandexUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-10 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#1a1a1a]/80 text-white text-sm font-semibold border border-border hover:border-primary/40 hover:text-primary transition-all"
                    >
                        <ExternalLink size={18} />
                        Открыть на Яндекс.Картах
                    </a>
                </section>

                <section className="bg-surface rounded-3xl p-8 lg:p-10 border border-border shadow-lg shadow-black/20">
                    <h2 className="text-2xl font-bold text-white mb-4 font-montserrat">Как добраться</h2>
                    <p className="text-text-secondary text-sm mb-6 leading-relaxed">
                        Станции метро «Автозаводская» (~510 м), «Котовского» (~560 м). Точка на карте совпадает с официальной карточкой организации.
                    </p>
                    <div className="rounded-2xl overflow-hidden border border-border aspect-[4/3] bg-[#111111]">
                        <iframe
                            title="Perfect Look Service & Wash на карте"
                            src="https://yandex.ru/map-widget/v1/org/173853106722"
                            width="100%"
                            height="100%"
                            className="min-h-[280px] w-full border-0"
                            allowFullScreen
                        />
                    </div>
                </section>
            </div>
        </main>
    );
}
