import React from 'react';
import { Lock } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Политика конфиденциальности | TechnoHaos',
    description: 'Политика обработки персональных данных в магазине TechnoHaos.',
    alternates: { canonical: 'https://technohaos.by/privacy' },
    openGraph: {
        title: 'Политика конфиденциальности | TechnoHaos',
        description: 'Политика обработки персональных данных в магазине TechnoHaos.',
        url: 'https://technohaos.by/privacy',
        type: 'website',
    },
};

export default function PrivacyPage() {
    const breadcrumbs = [
        { label: 'Политика конфиденциальности' }
    ];

    return (
        <main className="min-h-screen pt-4 md:pt-8 pb-20 bg-[#111111]/50">
            <div className="container px-4 text-white">
                <div className="mb-8"><Breadcrumbs items={breadcrumbs} /></div>
                <div className="max-w-3xl mx-auto bg-[#0a0a0a] rounded-3xl p-8 md:p-12 shadow-sm border border-zinc-800">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-primary flex items-center justify-center flex-shrink-0">
                            <Lock size={32} />
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold font-heading">Политика<br />конфиденциальности</h1>
                    </div>

                    <div className="prose prose-lg prose-primary max-w-none text-gray-600">
                        <p className="lead text-xl text-gray-200 font-medium mb-8">
                            Настоящая Политика конфиденциальности действует в отношении всей информации, которую сайт <strong>TechnoHaos</strong> может получить о Пользователе во время использования сайта, программ и продуктов сайта.
                        </p>

                        <h3 className="text-xl font-bold text-white mb-4 mt-8">1. Общие положения</h3>
                        <p className="mb-4">
                            Использование Пользователем сайта TechnoHaos означает согласие с настоящей Политикой конфиденциальности и условиями обработки персональных данных Пользователя.
                        </p>

                        <h3 className="text-xl font-bold text-white mb-4 mt-8">2. Предмет политики конфиденциальности</h3>
                        <p className="mb-4">
                            Настоящая Политика конфиденциальности устанавливает обязательства Администрации сайта по неразглашению и обеспечению режима защиты конфиденциальности персональных данных, которые Пользователь предоставляет по запросу Администрации сайта при регистрации на сайте или при оформлении заказа для приобретения Товара.
                        </p>
                        <p className="mb-4">Персональные данные, разрешённые к обработке в рамках настоящей Политики конфиденциальности, предоставляются Пользователем путём заполнения форм на сайте и включают в себя следующую информацию:</p>
                        <ul className="list-disc pl-5 mb-6 space-y-2">
                            <li>Фамилия, Имя, Отчество Пользователя;</li>
                            <li>Контактный телефон Пользователя;</li>
                            <li>Адрес электронной почты (e-mail);</li>
                            <li>Адрес доставки Товара.</li>
                        </ul>

                        <h3 className="text-xl font-bold text-white mb-4 mt-8">3. Цели сбора персональной информации пользователя</h3>
                        <p className="mb-4">
                            Персональные данные Пользователя Администрация сайта интернет-магазина может использовать в целях:
                        </p>
                        <ul className="list-disc pl-5 mb-6 space-y-2">
                            <li>Идентификации Пользователя, зарегистрированного на сайте, для оформления заказа и (или) заключения Договора купли-продажи товара.</li>
                            <li>Установления с Пользователем обратной связи, включая направление уведомлений, запросов, касающихся использования Сайта, оказания услуг, обработку запросов и заявок от Пользователя.</li>
                            <li>Уведомления Пользователя Сайта о состоянии Заказа.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </main>
    );
}
