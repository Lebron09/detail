'use client';

import { Construction, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

export default function OrderStatusPage() {
    return (
        <main className="min-h-screen pt-4 md:pt-8 pb-20 bg-[#fafafa]">
            <div className="container px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
                <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mb-6 mx-auto">
                    <Construction size={48} className="text-primary animate-pulse" />
                </div>
                <h1 className="text-3xl md:text-4xl font-black font-heading text-white mb-4">
                    Отслеживание заказа<br /><span className="text-primary">в разработке</span>
                </h1>
                <p className="text-gray-500 max-w-md mx-auto mb-8 text-lg">
                    Мы работаем над созданием удобного сервиса для отслеживания ваших заказов в реальном времени.
                </p>
                <Link href="/catalog" className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-xl font-bold hover:bg-primary-hover transition-all hover:scale-105 hover:shadow-lg shadow-primary/20">
                    <ArrowLeft size={20} /> Вернуться к покупкам
                </Link>
            </div>
        </main>
    );
}

// Original implementation preserved for future use
/*
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Package, Truck, CheckCircle, MapPin, Phone, MessageCircle, Clock } from 'lucide-react';
import React, { useState } from 'react';

export default function OrderStatusPage() {
    const [orderNumber, setOrderNumber] = useState('');
    const [showResult, setShowResult] = useState(false);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (orderNumber) setShowResult(true);
    };

    const getStepStyles = (status: string) => {
        if (status === 'done') return 'bg-black border-black text-white';
        if (status === 'current') return 'bg-primary border-primary text-white shadow-lg shadow-primary/30 scale-110';
        return 'bg-[#0a0a0a] border-zinc-700 text-gray-300';
    };

    return (
        <main className="min-h-screen pt-4 md:pt-8 pb-20 bg-[#fafafa]">
            <div className="container px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-black font-heading text-white mb-4 uppercase">Где мой заказ?</h1>
                    <p className="text-gray-500">Введите номер заказа, чтобы отследить его перемещение в реальном времени.</p>
                </div>

                <div className="bg-[#0a0a0a] rounded-[32px] p-8 lg:p-12 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-zinc-800 mb-12">
                    <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search size={22} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="ORD-XXXX-XXXX"
                                value={orderNumber}
                                onChange={e => setOrderNumber(e.target.value)}
                                className="w-full h-16 pl-14 pr-6 bg-[#111111] border-2 border-transparent rounded-2xl outline-none focus:bg-[#0a0a0a] focus:border-primary/50 focus:shadow-lg transition-all text-lg font-bold uppercase placeholder:normal-case placeholder:font-medium"
                            />
                        </div>
                        <button type="submit" className="h-16 px-10 bg-black text-white font-bold text-lg rounded-2xl hover:bg-primary hover:shadow-xl hover:shadow-primary/30 transition-all transform hover:-translate-y-1">
                            Найти
                        </button>
                    </form>
                </div>

                <AnimatePresence>
                    {showResult ? <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="bg-[#0a0a0a] rounded-[32px] overflow-hidden shadow-xl border border-zinc-800"
                    >
                        
                        <div className="h-[300px] w-full bg-[#1a1a1a] relative overflow-hidden group">
                            <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/light-v10/static/27.5615,53.9045,13,0/800x300?access_token=YOUR_TOKEN')] bg-cover bg-center grayscale opacity-50 group-hover:grayscale-0 transition-all duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/90" />

                            
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                                <div className="relative">
                                    <div className="w-4 h-4 bg-primary rounded-full relative z-10 border-2 border-white shadow-lg" />
                                    <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-75" />
                                    <div className="absolute -inset-8 bg-red-500/20 rounded-full blur-xl animate-pulse" />
                                </div>
                                <div className="mt-4 bg-[#0a0a0a] px-4 py-2 rounded-xl shadow-lg font-bold text-xs flex items-center gap-2 animate-bounce">
                                    <Truck size={14} className="text-primary" />
                                    Курьер в 15 мин
                                </div>
                            </div>
                        </div>

                        <div className="p-8 lg:p-12">
                            
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 border-b border-zinc-800 pb-8">
                                <div className="flex items-center gap-5">
                                    <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100">
                                        <Package size={32} />
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Заказ #{orderNumber || '7829'}</div>
                                        <h2 className="text-2xl font-black text-white">В пути</h2>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-full text-sm font-bold border border-green-100">
                                    <Clock size={16} />
                                    Прибудет сегодня до 18:00
                                </div>
                            </div>

                            
                            <div className="relative pl-8 md:pl-0">
                                
                                <div className="absolute left-[31px] top-0 bottom-0 w-0.5 bg-[#1a1a1a] md:hidden" />

                                
                                <div className="hidden md:block absolute top-[23px] left-0 right-0 h-0.5 bg-[#1a1a1a]" />

                                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                                    {[
                                        { icon: CheckCircle, title: 'Оформлен', time: '10:00', status: 'done' },
                                        { icon: Package, title: 'Собран', time: '12:30', status: 'done' },
                                        { icon: Truck, title: 'В пути', time: 'Сейчас', status: 'current', pulse: true },
                                        { icon: MapPin, title: 'Доставлен', time: '—', status: 'wait' },
                                    ].map((step) => (
                                        <div key={step.title} className="relative flex md:flex-col items-center gap-6 md:gap-4 z-10">
                                            <div className={`w-12 h-12 rounded-full border-4 flex items-center justify-center transition-all duration-300 ${getStepStyles(step.status)}`}>
                                                <step.icon size={20} />
                                            </div>
                                            <div className="md:text-center pb-6 md:pb-0 border-b border-zinc-800 md:border-0 w-full md:w-auto">
                                                <div className={`font-bold text-lg ${step.status === 'wait' ? 'text-gray-400' : 'text-white'}`}>{step.title}</div>
                                                <div className="text-sm text-gray-400 font-medium mt-1">{step.time}</div>
                                                {step.pulse ? <div className="mt-2 text-xs font-bold text-primary animate-pulse uppercase tracking-wider">Обновляется</div> : null}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        
                        <div className="bg-[#111111] p-6 flex items-center justify-between border-t border-zinc-800">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-zinc-800 overflow-hidden relative">
                                    <div className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-500 text-sm font-bold">
                                        АМ
                                    </div>
                                </div>
                                <div>
                                    <div className="font-bold text-white">Александр М.</div>
                                    <div className="text-xs text-gray-500 font-bold uppercase">Ваш курьер</div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="w-10 h-10 rounded-full bg-[#0a0a0a] border border-zinc-700 flex items-center justify-center text-gray-600 hover:text-primary hover:border-primary transition-colors">
                                    <Phone size={18} />
                                </button>
                                <button className="w-10 h-10 rounded-full bg-[#0a0a0a] border border-zinc-700 flex items-center justify-center text-gray-600 hover:text-primary hover:border-primary transition-colors">
                                    <MessageCircle size={18} />
                                </button>
                            </div>
                        </div>
                    </motion.div> : null}
                </AnimatePresence>
            </div>
        </main>
    );
}
*/