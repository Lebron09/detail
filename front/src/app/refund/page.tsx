import React from 'react';
import { RefreshCcw } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Возврат товара | TechnoHaos',
    description: 'Условия обмена и возврата товаров в интернет-магазине TechnoHaos. Гарантия 14 дней.',
    alternates: { canonical: 'https://technohaos.by/refund' },
    openGraph: {
        title: 'Возврат товара | TechnoHaos',
        description: 'Условия обмена и возврата товаров в интернет-магазине TechnoHaos. Гарантия 14 дней.',
        url: 'https://technohaos.by/refund',
        type: 'website',
    },
};

export default function RefundPage() {
    const breadcrumbs = [
        { label: 'Возврат товара' }
    ];

    return (
        <main className="min-h-screen pt-4 md:pt-8 pb-20 bg-[#111111]/50">
            <div className="container px-4 text-white">
                <div className="mb-8"><Breadcrumbs items={breadcrumbs} /></div>
                <div className="max-w-3xl mx-auto bg-[#0a0a0a] rounded-3xl p-8 md:p-12 shadow-sm border border-zinc-800">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-primary flex items-center justify-center flex-shrink-0">
                            <RefreshCcw size={32} />
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold font-heading">Возврат товара</h1>
                    </div>

                    <div className="prose prose-lg prose-primary max-w-none text-gray-600">
                        <p className="lead text-xl text-gray-200 font-medium mb-8">
                            Процедура возврата товара регламентируется Законом Республики Беларусь О защите прав потребителей.
                        </p>

                        <h3 className="text-xl font-bold text-white mb-4 mt-8">Возврат товара надлежащего качества</h3>
                        <p className="mb-4">
                            Потребитель вправе возвратить непродовольственный товар надлежащего качества или обменять его на аналогичный товар <strong>в течение 14 дней</strong> с момента передачи ему такого товара.
                        </p>
                        <p className="mb-4 font-medium">Требование потребителя об обмене либо возврате товара подлежит удовлетворению, если:</p>
                        <ul className="list-disc pl-5 mb-6 space-y-2">
                            <li>товар не был в употреблении;</li>
                            <li>сохранены его потребительские свойства и товарный вид;</li>
                            <li>сохранены потребительская тара (упаковка) и ярлыки;</li>
                            <li>имеются доказательства приобретения его у данного продавца.</li>
                        </ul>

                        <div className="bg-error/5 p-6 rounded-2xl border border-error/10 mt-8 mb-8">
                            <h4 className="font-bold text-white mb-2">Технически сложные товары</h4>
                            <p className="text-sm">
                                Обращаем ваше внимание, что <strong>технически сложные товары бытового назначения</strong> (электроника, бытовая техника, часы и др.) надлежащего качества, на которые установлены гарантийные сроки, <strong>обмену и возврату не подлежат</strong> (Постановление Совета Министров РБ от 14.06.2002 N 778).
                            </p>
                        </div>

                        <h3 className="text-xl font-bold text-white mb-4 mt-8">Возврат товара ненадлежащего качества</h3>
                        <p className="mb-4">
                            В случае обнаружения недостатков товара (скрытого производственного брака), вы вправе предъявить требования о бесплатном устранении недостатков (ремонте), замене на товар аналогичной модели или возврате уплаченной за товар суммы в течение гарантийного срока.
                        </p>
                        <p>Для подтверждения производственного дефекта товар должен быть передан в авторизованный сервисный центр для проведения диагностики и получения соответствующего акта.</p>
                    </div>
                </div>
            </div>
        </main>
    );
}
