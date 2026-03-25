import React from 'react';
import { Building2, FileText, CheckCircle2, Phone, Mail } from 'lucide-react';
import { CONTACT_INFO } from '@/constants';

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Для юридических лиц | TechnoHaos',
    description: 'Сотрудничество с юридическими лицами. Безналичный расчет, полный пакет документов, персональный менеджер.',
    alternates: { canonical: 'https://technohaos.by/legal-entities' },
    openGraph: {
        title: 'Для юридических лиц | TechnoHaos',
        description: 'Сотрудничество с юридическими лицами. Безналичный расчет, полный пакет документов, персональный менеджер.',
        url: 'https://technohaos.by/legal-entities',
        type: 'website',
    },
};

export default function LegalEntitiesPage() {
    return (
        <main className="min-h-screen pt-4 md:pt-8 pb-20 bg-black">
            <div className="container px-4 sm:px-6 lg:px-8">
                {/* Hero Section */}
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold font-heading mb-6">
                        Для юридических лиц
                    </h1>
                    <p className="text-lg text-gray-600 leading-relaxed">
                        Мы предлагаем выгодные условия сотрудничества для компаний и организаций.
                        Оснащение офисов, корпоративные подарки и оптовые поставки техники.
                    </p>
                </div>

                {/* Benefits Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                    <div className="bg-[#0a0a0a] p-8 rounded-[32px] shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-14 h-14 bg-red-500/10 rounded-2xl flex items-center justify-center text-primary mb-6">
                            <FileText size={32} />
                        </div>
                        <h3 className="text-xl font-bold font-heading mb-3">Полный пакет документов</h3>
                        <p className="text-gray-600">
                            Предоставляем все необходимые документы для бухгалтерии: договор, счет-фактуру, накладные. Работаем с НДС.
                        </p>
                    </div>

                    <div className="bg-[#0a0a0a] p-8 rounded-[32px] shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-14 h-14 bg-red-500/10 rounded-2xl flex items-center justify-center text-primary mb-6">
                            <Building2 size={32} />
                        </div>
                        <h3 className="text-xl font-bold font-heading mb-3">Безналичный расчет</h3>
                        <p className="text-gray-600">
                            Удобная оплата по безналичному расчету. Выставляем счет в течение 15 минут после оформления заказа.
                        </p>
                    </div>

                    <div className="bg-[#0a0a0a] p-8 rounded-[32px] shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-14 h-14 bg-red-500/10 rounded-2xl flex items-center justify-center text-primary mb-6">
                            <CheckCircle2 size={32} />
                        </div>
                        <h3 className="text-xl font-bold font-heading mb-3">Персональный менеджер</h3>
                        <p className="text-gray-600">
                            За вами будет закреплен специалист, который поможет с подбором техники и оформлением заказа.
                        </p>
                    </div>
                </div>

                {/* How to Order Section */}
                <div className="bg-[#0a0a0a] rounded-[40px] p-8 md:p-12 shadow-sm border border-zinc-800 mb-20">
                    <h2 className="text-3xl font-bold font-heading mb-10 text-center">Как оформить заказ?</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden md:block absolute top-8 left-[12%] right-[12%] h-0.5 bg-[#1a1a1a] -z-10" />

                        {[
                            { step: '01', title: 'Выберите товары', desc: 'Добавьте нужные товары в корзину на сайте' },
                            { step: '02', title: 'Оформите заказ', desc: 'В корзине выберите тип плательщика "Юридическое лицо"' },
                            { step: '03', title: 'Получите счет', desc: 'Менеджер свяжется с вами и выставит счет на оплату' },
                            { step: '04', title: 'Получите товар', desc: 'После оплаты доставим заказ вместе с документами' },
                        ].map((item, idx) => (
                            <div key={idx} className="flex flex-col items-center text-center bg-[#0a0a0a]">
                                <div className="w-16 h-16 rounded-full bg-[#0a0a0a] border-4 border-primary/10 text-primary font-bold text-xl flex items-center justify-center mb-6 shadow-sm">
                                    {item.step}
                                </div>
                                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                                <p className="text-sm text-gray-500">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Contact Section */}
                <div className="bg-gray-900 rounded-[40px] p-8 md:p-16 text-white text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent opacity-50" />
                    
                    <div className="relative z-10 max-w-2xl mx-auto">
                        <h2 className="text-3xl md:text-4xl font-bold font-heading mb-6">
                            Остались вопросы?
                        </h2>
                        <p className="text-gray-400 text-lg mb-10">
                            Свяжитесь с нашим отделом по работе с корпоративными клиентами. 
                            Мы ответим на все вопросы и поможем подобрать оптимальное решение.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                            <a 
                                href={`tel:${CONTACT_INFO.phoneRaw}`} 
                                className="flex items-center gap-3 bg-[#0a0a0a] text-white px-8 py-4 rounded-2xl font-bold hover:bg-[#1a1a1a] transition-colors w-full sm:w-auto justify-center"
                            >
                                <Phone size={20} className="text-primary" />
                                {CONTACT_INFO.phone}
                            </a>
                            <a 
                                href={`mailto:${CONTACT_INFO.email}`} 
                                className="flex items-center gap-3 bg-[#0a0a0a]/10 text-white px-8 py-4 rounded-2xl font-bold hover:bg-[#0a0a0a]/20 transition-colors w-full sm:w-auto justify-center backdrop-blur-sm"
                            >
                                <Mail size={20} />
                                {CONTACT_INFO.email}
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
