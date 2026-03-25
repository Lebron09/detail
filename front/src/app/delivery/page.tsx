'use client';

import { Truck, Clock, MapPin, CreditCard, Package, Shield } from 'lucide-react';
import React from 'react';

const deliveryMethods = [
    { icon: Truck, title: 'Доставка по Минску', desc: 'В тот же день при заказе до 14:00.', price: 'Бесплатно' },
    { icon: MapPin, title: 'Доставка по Беларуси', desc: 'Доставка курьером или почтой в любой населенный пункт.', price: 'Бесплатно' },
    { icon: Package, title: 'Самовывоз', desc: 'Забрать заказ можно в нашем магазине по адресу: Красная улица, 7.', price: 'Бесплатно' },
];

const paymentMethods = [
    { icon: CreditCard, title: 'Банковской картой', desc: 'Visa, Mastercard, Белкарт онлайн или при получении.' },
    { icon: Shield, title: 'Оплата частями', desc: 'Оформление оплаты частями через банки-партнеры.' },
    { icon: Clock, title: 'Наличными', desc: 'Оплата при получении.' },
];

export default function DeliveryPage() {
    return (
        <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-white font-sofia uppercase mb-8">Доставка и оплата</h1>

            <div className="grid grid-cols-2 max-lg:grid-cols-1 gap-8">
                <section className="bg-[#0a0a0a] rounded-3xl p-8">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                        <Truck className="text-primary" size={28} /> Способы доставки
                    </h2>
                    <div className="flex flex-col gap-4">
                        {deliveryMethods.map((method) => (
                            <div key={method.title} className="flex items-start gap-4 p-4 bg-[#111111] rounded-2xl">
                                <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-primary flex-shrink-0">
                                    <method.icon size={24} />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className="font-bold text-white">{method.title}</h3>
                                        <span className="text-primary font-semibold">{method.price}</span>
                                    </div>
                                    <p className="text-gray-500 text-sm">{method.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="bg-[#0a0a0a] rounded-3xl p-8">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                        <CreditCard className="text-primary" size={28} /> Способы оплаты
                    </h2>
                    <div className="flex flex-col gap-4">
                        {paymentMethods.map((method) => (
                            <div key={method.title} className="flex items-start gap-4 p-4 bg-[#111111] rounded-2xl">
                                <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-primary flex-shrink-0">
                                    <method.icon size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white mb-1">{method.title}</h3>
                                    <p className="text-gray-500 text-sm">{method.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}
