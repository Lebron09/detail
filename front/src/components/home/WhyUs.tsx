import { Package, Truck, ArrowRight, ShieldCheck, CreditCard } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

export const WhyUs = () => {
    return (
        <section className="py-12 lg:py-16 relative overflow-hidden bg-black">
            <div className="absolute right-0 bottom-0 w-[800px] h-[800px] bg-primary/15 rounded-full blur-[120px] pointer-events-none opacity-70" />

            <div className="container relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <span className="text-primary font-bold tracking-[0.2em] uppercase text-xs mb-4 block">Преимущества</span>
                    <h2 className="text-4xl md:text-5xl font-black font-heading text-white leading-tight mb-6">
                        Почему выбирают <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-primary to-red-700">Perfect Look</span>
                    </h2>
                    <p className="text-gray-400 text-lg leading-relaxed">
                        Мы не просто моем автомобиль — мы восстанавливаем внешний вид и защищаем его на каждый день.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(250px,auto)]">

                    {/* Assortment — spans 2 cols */}
                    <FeatureCard className="md:col-span-2 bg-[#111111] border-zinc-800">
                        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br from-red-950/40 to-zinc-950 rounded-bl-[200px] z-0 transition-transform duration-700 group-hover:scale-110" />
                        <div className="relative z-10 h-full flex flex-col justify-between">
                            <div className="w-16 h-16 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mb-6 ring-1 ring-primary/25">
                                <Package size={32} />
                            </div>
                            <div>
                                <div className="flex items-baseline gap-3 mb-2">
                                    <span className="text-4xl font-black text-primary leading-none">Огромный выбор</span>
                                </div>
                                <h3 className="text-2xl font-bold font-heading mb-3 text-white">Всё в одном месте</h3>
                                <p className="text-gray-400 leading-relaxed max-w-lg">
                                    Комплексные детейлинг-решения: от бережной мойки и полировки до защитных покрытий и ухода за салоном.
                                </p>
                            </div>
                        </div>
                    </FeatureCard>

                    <FeatureCard className="md:row-span-2 bg-black text-white shadow-[0_20px_40px_rgba(0,0,0,0.2)] hover:shadow-[0_30px_60px_rgba(0,0,0,0.3)] border-none">
                        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black z-0" />
                        <div className="absolute top-0 right-0 w-full h-full bg-[url('/assets/grid-pattern.svg')] opacity-[0.05] pointer-events-none" />
                        <div className="relative z-10 h-full flex flex-col items-center text-center justify-center gap-6">
                            <div className="transform transition-transform duration-500">
                                <span className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/10 tracking-tighter">100%</span>
                            </div>
                            <div>
                                <h3 className="text-3xl font-bold font-heading mb-3">Гарантия качества работ</h3>
                                <p className="text-gray-400 leading-relaxed">
                                    Работаем по регламенту и используем профессиональную автохимию проверенных брендов.
                                </p>
                            </div>
                        </div>
                    </FeatureCard>

                    {/* Delivery */}
                    <FeatureCard className="bg-[#111111] border-zinc-800">
                        <div className="relative z-10">
                            <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] text-primary flex items-center justify-center mb-6 ring-1 ring-zinc-700">
                                <Truck size={32} />
                            </div>
                            <h3 className="text-2xl font-bold font-heading mb-3 text-white">Быстрая запись</h3>
                            <p className="text-gray-400 leading-relaxed">
                                Подберем удобное время и подготовим автомобиль точно в срок.
                            </p>
                        </div>
                    </FeatureCard>

                    {/* Installments */}
                    <FeatureCard className="bg-gradient-to-br from-primary via-rose-600 to-red-950 shadow-[0_10px_40px_rgba(225,29,72,0.35)] hover:shadow-[0_20px_50px_rgba(225,29,72,0.45)] text-white border-none">
                        <div className="relative z-10">
                            <div className="w-16 h-16 rounded-2xl bg-[#0a0a0a]/10 text-white flex items-center justify-center mb-6">
                                <CreditCard size={32} />
                            </div>
                            <h3 className="text-2xl font-bold font-heading mb-3">Гибкая оплата</h3>
                            <p className="text-rose-100/90 leading-relaxed mb-6">
                                Наличный и безналичный расчет, прозрачная стоимость без скрытых доплат.
                            </p>
                            <Link
                                href="/delivery"
                                className="flex items-center gap-2 text-sm font-bold bg-[#0a0a0a]/20 hover:bg-[#0a0a0a]/30 px-4 py-2 rounded-full transition-colors backdrop-blur-sm w-max"
                            >
                                Подробнее <ArrowRight size={16} />
                            </Link>
                        </div>
                    </FeatureCard>
                </div>
            </div>
        </section>
    );
};

const FeatureCard = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`relative group overflow-hidden rounded-[40px] p-10 shadow-[0_10px_40px_rgba(0,0,0,0.35)] border border-zinc-800 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 ${className}`}>
        {children}
    </div>
);
