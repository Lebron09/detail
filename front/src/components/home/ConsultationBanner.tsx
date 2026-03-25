'use client';

import { motion } from 'framer-motion';
import { Phone, ArrowRight, Sparkles } from 'lucide-react';
import { CONTACT_INFO } from '@/constants';

export const ConsultationBanner = () => {
    const openModal = () => {
        window.dispatchEvent(new CustomEvent('open-consultation-modal'));
    };

    return (
        <section className="py-10 md:py-16 px-4 md:px-6">
            <div className="max-w-[1440px] mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="relative overflow-hidden rounded-[2rem]"
                    style={{ background: 'linear-gradient(135deg, #0a0f1e 0%, #0f1f40 45%, #0a0f1e 100%)' }}
                >
                    {/* Grid overlay */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.03]"
                        style={{
                            backgroundImage: 'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
                            backgroundSize: '48px 48px',
                        }}
                    />

                    {/* Glow spots */}
                    <div className="pointer-events-none absolute -top-20 -left-20 w-[450px] h-[450px] rounded-full blur-[90px] opacity-30" style={{ background: 'radial-gradient(circle, #3b82f6, transparent 70%)' }} />
                    <div className="pointer-events-none absolute -bottom-20 right-[5%] w-[500px] h-[500px] rounded-full blur-[100px] opacity-25" style={{ background: 'radial-gradient(circle, #f97316, transparent 70%)' }} />

                    {/* Top accent line */}
                    <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent 5%, rgba(249,115,22,0.7) 35%, rgba(59,130,246,0.5) 65%, transparent 95%)' }} />


                    <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 px-8 py-12 md:px-16 md:py-14">

                        {/* Left */}
                        <div className="text-center lg:text-left">
                            {/* Badge */}
                            <div
                                className="inline-flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.18em]"
                                style={{ background: 'rgba(249,115,22,0.12)', border: '1px solid rgba(249,115,22,0.3)', color: '#fb923c' }}
                            >
                                <Sparkles size={11} />
                                консультация эксперта
                            </div>

                            {/* Main headline */}
                            <h2 className="font-heading font-black leading-[0.92] tracking-tight mb-5">
                                <span
                                    className="block text-transparent bg-clip-text"
                                    style={{
                                        backgroundImage: 'linear-gradient(100deg, #f97316 0%, #fdba74 60%, #f97316 100%)',
                                        fontSize: 'clamp(3.8rem, 9vw, 7.5rem)',
                                        WebkitTextStroke: '1px transparent',
                                        filter: 'drop-shadow(0 0 48px rgba(249,115,22,0.45))',
                                    }}
                                >
                                    Бесплатно
                                </span>
                                <span
                                    className="block font-semibold"
                                    style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.75rem)', color: 'rgba(255,255,255,0.5)', marginTop: '0.35em', letterSpacing: '-0.01em' }}
                                >
                                    подберём услуги под ваше авто
                                </span>
                            </h2>

                            {/* Subtext */}
                            <p className="flex items-center gap-2 text-sm justify-center lg:justify-start" style={{ color: 'rgba(255,255,255,0.35)' }}>
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 shadow-[0_0_8px_#4ade80]" />
                                Онлайн · отвечаем за&nbsp;<span style={{ color: 'rgba(255,255,255,0.65)', fontWeight: 600 }}>5 минут</span>
                            </p>
                        </div>

                        {/* Right: buttons */}
                        <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 w-full sm:w-auto">
                            <button
                                onClick={openModal}
                                className="group relative flex items-center justify-center gap-2.5 h-14 px-8 rounded-2xl font-bold text-base text-white overflow-hidden transition-all duration-300 hover:scale-[1.04] active:scale-[0.98]"
                                style={{
                                    background: 'linear-gradient(135deg, #f97316, #ea580c)',
                                    boxShadow: '0 0 0 1px rgba(249,115,22,0.3), 0 8px 32px rgba(249,115,22,0.45)',
                                }}
                            >
                                <span className="relative z-10 flex items-center gap-2.5">
                                    Получить консультацию
                                    <ArrowRight size={17} className="transition-transform duration-200 group-hover:translate-x-1" />
                                </span>
                                {/* Shine sweep */}
                                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out bg-gradient-to-r from-transparent via-white/15 to-transparent skew-x-12" />
                            </button>
                            <a
                                href={`tel:${CONTACT_INFO.phoneRaw}`}
                                className="group flex items-center justify-center gap-2.5 h-14 px-7 rounded-2xl font-bold text-base transition-all duration-300 hover:scale-[1.04] active:scale-[0.98]"
                                style={{
                                    background: 'rgba(255,255,255,0.04)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    color: 'rgba(255,255,255,0.8)',
                                    backdropFilter: 'blur(12px)',
                                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
                                }}
                            >
                                <div
                                    className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors duration-200 group-hover:bg-[#0a0a0a]/15"
                                    style={{ background: 'rgba(255,255,255,0.07)' }}
                                >
                                    <Phone size={15} />
                                </div>
                                Позвонить
                            </a>
                        </div>
                    </div>

                    {/* Bottom accent line */}
                    <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent 5%, rgba(59,130,246,0.25) 50%, transparent 95%)' }} />
                </motion.div>
            </div>
        </section>
    );
};
