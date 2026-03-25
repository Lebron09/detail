'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AddonGroup, AddonOption } from '@/types';
import {
    ShieldCheck, Sparkles, Settings2,
    CheckCircle2, Circle, ChevronDown,
    Check, X, ArrowRight, Layers,
} from 'lucide-react';
import { formatPrice } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';

// ─── meta ─────────────────────────────────────────────────────────────────────

const getGroupMeta = (title: string, type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE') => {
    const t = title.toLowerCase();
    if (t.includes('гарант') || t.includes('защит')) return {
        Icon: ShieldCheck, bgClass: 'bg-indigo-600',
        shadowClass: 'shadow-[0_4px_16px_rgba(79,70,229,0.3)]',
        textPrimaryCls: 'text-indigo-600', bgPrimaryLightCls: 'bg-indigo-50',
        bgPrimaryCls: 'bg-indigo-600', borderPrimaryCls: 'border-indigo-500',
        shadowPrimaryCls: 'shadow-[0_8px_32px_-8px_rgba(79,70,229,0.25)]',
        accentRgb: '79,70,229', gradFrom: 'from-indigo-600', gradTo: 'to-violet-600',
        gradStyle: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
        dotColor: '#4f46e5',
    };
    if (type === 'MULTIPLE_CHOICE' || t.includes('сервис')) return {
        Icon: Sparkles, bgClass: 'bg-rose-500',
        shadowClass: 'shadow-[0_4px_16px_rgba(244,63,94,0.3)]',
        textPrimaryCls: 'text-rose-500', bgPrimaryLightCls: 'bg-rose-50',
        bgPrimaryCls: 'bg-rose-500', borderPrimaryCls: 'border-rose-400',
        shadowPrimaryCls: 'shadow-[0_8px_32px_-8px_rgba(244,63,94,0.25)]',
        accentRgb: '244,63,94', gradFrom: 'from-rose-500', gradTo: 'to-pink-500',
        gradStyle: 'linear-gradient(135deg, #f43f5e, #ec4899)',
        dotColor: '#f43f5e',
    };
    return {
        Icon: Settings2, bgClass: 'bg-gray-800',
        shadowClass: 'shadow-[0_4px_16px_rgba(31,41,55,0.3)]',
        textPrimaryCls: 'text-white', bgPrimaryLightCls: 'bg-[#1a1a1a]',
        bgPrimaryCls: 'bg-gray-900', borderPrimaryCls: 'border-gray-700',
        shadowPrimaryCls: 'shadow-[0_8px_32px_-8px_rgba(31,41,55,0.15)]',
        accentRgb: '31,41,55', gradFrom: 'from-gray-800', gradTo: 'to-gray-900',
        gradStyle: 'linear-gradient(135deg, #1f2937, #111827)',
        dotColor: '#1f2937',
    };
};

function parseFeatures(html: string): string[] {
    return (html.match(/<li[^>]*>([\s\S]*?)<\/li>/gi) || [])
        .map(m => m.replace(/<[^>]+>/g, '').trim()).filter(Boolean);
}

function buildFeatureUnion(options: AddonOption[]): string[] {
    const seen = new Set<string>(); const union: string[] = [];
    for (const opt of options)
        for (const f of parseFeatures(opt.description || '')) {
            const k = f.toLowerCase();
            if (!seen.has(k)) { seen.add(k); union.push(f); }
        }
    return union;
}

interface ProductAddonsProps {
    addons: AddonGroup[];
    basePrice: number;
    selectedMap: Record<number, number[]>;
    onChange: (groupId: number, optionIds: number[]) => void;
}

// ─── WarrantySlider ───────────────────────────────────────────────────────────

interface WarrantySliderProps {
    options: AddonOption[];
    allFeatures: string[];
    featureSets: Set<string>[];
    selectedId: number | undefined;
    meta: ReturnType<typeof getGroupMeta>;
    calculatePrice: (opt: AddonOption) => number;
    recommendedId: number | undefined;
    onSelect: (id: number) => void;
    onDeselect?: () => void;
    onOpenCompare?: (initialTabIdx: number) => void;
}

const PEEK_PX = 24; // px виден следующий слайд

function WarrantySlider({ options, allFeatures, featureSets, selectedId, meta, calculatePrice, recommendedId, onSelect, onDeselect, onOpenCompare }: WarrantySliderProps) {
    const trackRef = React.useRef<HTMLDivElement>(null);
    const [activeIdx, setActiveIdx] = React.useState(() => {
        const i = options.findIndex(o => o.id === selectedId);
        return i >= 0 ? i : 0;
    });

    const getSlideWidth = React.useCallback(() => {
        const el = trackRef.current;
        return el ? el.offsetWidth - PEEK_PX : 0;
    }, []);

    const scrollToIdx = React.useCallback((idx: number) => {
        const el = trackRef.current;
        if (!el) return;
        const w = getSlideWidth();
        el.scrollTo({ left: w * idx, behavior: 'smooth' });
        setActiveIdx(idx);
        onSelect(options[idx].id);
    }, [options, onSelect, getSlideWidth]);

    const scrollTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const handleScroll = React.useCallback(() => {
        if (scrollTimer.current) clearTimeout(scrollTimer.current);
        scrollTimer.current = setTimeout(() => {
            const el = trackRef.current;
            if (!el) return;
            const w = getSlideWidth();
            if (w === 0) return;
            const idx = Math.min(Math.round(el.scrollLeft / w), options.length - 1);
            if (idx !== activeIdx) {
                setActiveIdx(idx);
                onSelect(options[idx].id);
            }
        }, 80);
    }, [activeIdx, options, onSelect, getSlideWidth]);

    React.useEffect(() => {
        const el = trackRef.current;
        if (!el) return;
        const i = options.findIndex(o => o.id === selectedId);
        const target = i >= 0 ? i : 0;
        requestAnimationFrame(() => {
            const w = getSlideWidth();
            el.scrollLeft = w * target;
            setActiveIdx(target);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="flex flex-col gap-2">
            {/* ── MOBILE: vertical column of cards ── */}
            <div className="flex sm:hidden flex-col gap-3">
                {options.map((opt, i) => {
                    const price = calculatePrice(opt);
                    const isSel = selectedId === opt.id;
                    const isRec = opt.id === recommendedId;
                    const featureSet = featureSets[i];

                    return (
                        <motion.div
                            key={opt.id}
                            onClick={() => { isSel && onDeselect ? onDeselect() : onSelect(opt.id); }}
                            animate={{ scale: isSel ? 1 : 0.99 }}
                            transition={{ duration: 0.15 }}
                            className="flex rounded-2xl overflow-hidden cursor-pointer"
                            style={{
                                boxShadow: isSel
                                    ? `0 6px 24px -8px rgba(${meta.accentRgb},0.5), 0 0 0 2px rgba(${meta.accentRgb},0.7)`
                                    : '0 2px 8px -3px rgba(0,0,0,0.07), 0 0 0 1.5px #eeeef2',
                            }}
                        >
                            {/* Левая полоска — цвет + название + цена */}
                            <div
                                className="relative flex-shrink-0 w-[110px] flex flex-col justify-between px-3 py-3 overflow-hidden"
                                style={{ background: isSel ? meta.gradStyle : '#f4f4f8' }}
                            >
                                {/* декор-кружки */}
                                <div className="absolute -right-4 -top-4 w-14 h-14 rounded-full bg-[#0a0a0a]/10 pointer-events-none" />
                                <div className="absolute -left-3 -bottom-3 w-10 h-10 rounded-full bg-[#0a0a0a]/5 pointer-events-none" />

                                <div className="relative flex flex-col gap-1">
                                    {isRec && (
                                        <span
                                            className="self-start text-[7px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-[4px] mb-0.5"
                                            style={{
                                                background: isSel ? 'rgba(255,255,255,0.22)' : meta.gradStyle,
                                                color: '#fff',
                                            }}
                                        >
                                            Попул.
                                        </span>
                                    )}
                                    <div
                                        className="text-[12px] font-black leading-tight"
                                        style={{ color: isSel ? '#fff' : '#111827' }}
                                    >
                                        {opt.title}
                                    </div>
                                </div>

                                <div className="relative flex items-baseline gap-0.5 mt-2">
                                    <span
                                        className="text-[15px] font-black leading-none tracking-tight"
                                        style={{ color: isSel ? '#fff' : meta.dotColor }}
                                    >
                                        {price > 0 ? `+${price.toLocaleString('ru-RU')}` : 'Вкл.'}
                                    </span>
                                    {price > 0 && (
                                        <span
                                            className="text-[9px] font-bold"
                                            style={{ color: isSel ? 'rgba(255,255,255,0.55)' : '#9ca3af' }}
                                        >
                                            BYN
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Правая часть — фичи + выбрать */}
                            <div className="flex-1 bg-[#0a0a0a] px-3 py-3 flex flex-col justify-between gap-2 min-w-0">
                                <div className="flex flex-col gap-1.5">
                                    {Array.from(featureSet).slice(0, 3).map((f, fi) => (
                                        <div key={fi} className="flex items-start gap-1.5">
                                            <Check
                                                size={10}
                                                className="flex-shrink-0 mt-[2px]"
                                                style={{ color: isSel ? meta.dotColor : '#d1d5db' }}
                                                strokeWidth={3}
                                            />
                                            <span className="text-[11px] text-gray-500 font-medium leading-snug">{f}</span>
                                        </div>
                                    ))}
                                    {featureSet.size > 3 && (
                                        <button
                                            type="button"
                                            onClick={e => { e.stopPropagation(); if (onOpenCompare) onOpenCompare(i); }}
                                            className="text-left pl-[14px] text-[10px] font-bold"
                                            style={{ color: meta.dotColor }}
                                        >
                                            + ещё {featureSet.size - 3} →
                                        </button>
                                    )}
                                </div>

                                {/* Кнопка выбрать */}
                                <div
                                    className="flex items-center gap-1.5 pt-2 border-t"
                                    style={{ borderColor: isSel ? `rgba(${meta.accentRgb},0.12)` : '#f3f4f6' }}
                                >
                                    <div
                                        className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200"
                                        style={{
                                            background: isSel ? meta.gradStyle : 'transparent',
                                            border: isSel ? 'none' : '1.5px solid #d1d5db',
                                        }}
                                    >
                                        {isSel && <Check size={9} className="text-white" strokeWidth={3.5} />}
                                    </div>
                                    <span
                                        className="text-[11px] font-black"
                                        style={{ color: isSel ? meta.dotColor : '#9ca3af' }}
                                    >
                                        {isSel ? 'Выбрано' : 'Выбрать'}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* ── DESKTOP: column of cards ── */}
            <div className="hidden sm:flex flex-col gap-3">
                {options.map((opt, i) => {
                    const price = calculatePrice(opt);
                    const isSel = selectedId === opt.id;
                    const isRec = opt.id === recommendedId;
                    const featureSet = featureSets[i];

                    return (
                        <motion.div
                            key={opt.id}
                            onClick={() => { isSel && onDeselect ? onDeselect() : (onSelect(opt.id), setActiveIdx(i)); }}
                            animate={{ scale: isSel ? 1 : 0.98 }}
                            transition={{ duration: 0.18, ease: 'easeOut' }}
                            className="relative flex flex-col rounded-[18px] cursor-pointer overflow-hidden"
                            style={{
                                boxShadow: isSel
                                    ? `0 8px 28px -8px rgba(${meta.accentRgb},0.45), 0 0 0 2.5px rgba(${meta.accentRgb},0.7)`
                                    : '0 2px 10px -4px rgba(0,0,0,0.07), 0 0 0 1.5px #f0f0f3',
                            }}
                        >
                            <div
                                className="relative px-3 pt-3 pb-3 flex flex-col gap-0.5 overflow-hidden"
                                style={{ background: isSel ? meta.gradStyle : '#f6f6fa' }}
                            >
                                <div className="absolute -right-3 -top-3 w-12 h-12 rounded-full bg-[#0a0a0a]/10 pointer-events-none" />
                                {isRec && (
                                    <span
                                        className="self-start text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-[4px] mb-0.5"
                                        style={{ background: isSel ? 'rgba(255,255,255,0.22)' : meta.gradStyle, color: '#fff' }}
                                    >
                                        Попул.
                                    </span>
                                )}
                                <h4 className="text-[13px] font-black leading-snug" style={{ color: isSel ? '#fff' : '#111' }}>
                                    {opt.title}
                                </h4>
                                <div className="flex items-baseline gap-0.5 mt-0.5">
                                    <span className="text-[15px] font-black leading-none tracking-tight" style={{ color: isSel ? '#fff' : meta.dotColor }}>
                                        {price > 0 ? `+${price.toLocaleString('ru-RU')}` : 'Вкл.'}
                                    </span>
                                    {price > 0 && (
                                        <span className="text-[10px] font-bold" style={{ color: isSel ? 'rgba(255,255,255,0.6)' : '#9ca3af' }}>BYN</span>
                                    )}
                                </div>
                            </div>

                            <div className="flex-1 px-3 pt-2.5 pb-3 flex flex-col gap-1.5 bg-[#0a0a0a]">
                                {Array.from(featureSet).slice(0, 3).map((f, fi) => (
                                    <div key={fi} className="flex items-start gap-1.5">
                                        <Check size={11} className="flex-shrink-0 mt-0.5" style={{ color: isSel ? meta.dotColor : '#9ca3af' }} strokeWidth={3} />
                                        <span className="text-[11px] text-gray-600 font-medium leading-snug">{f}</span>
                                    </div>
                                ))}
                                {featureSet.size > 3 && (
                                    <span className="text-[10px] text-gray-400 font-semibold pl-[15px]">+ ещё {featureSet.size - 3}</span>
                                )}
                            </div>

                            <div
                                className="mx-3 mb-3 mt-auto pt-2 border-t flex items-center gap-1.5 bg-[#0a0a0a]"
                                style={{ borderColor: isSel ? `rgba(${meta.accentRgb},0.15)` : '#f0f0f3' }}
                            >
                                <div
                                    className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                                    style={{ background: isSel ? meta.gradStyle : 'transparent', border: isSel ? 'none' : '1.5px solid #d1d5db' }}
                                >
                                    {isSel && <Check size={9} className="text-white" strokeWidth={3.5} />}
                                </div>
                                <span className="text-[11px] font-bold" style={{ color: isSel ? meta.dotColor : '#9ca3af' }}>
                                    {isSel ? 'Выбрано' : 'Выбрать'}
                                </span>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── WarrantyCompareModal ─────────────────────────────────────────────────────

interface WarrantyCompareModalProps {
    options: AddonOption[];
    selectedId: number | undefined;
    meta: ReturnType<typeof getGroupMeta>;
    allFeatures: string[];
    featureSets: Set<string>[];
    calculatePrice: (opt: AddonOption) => number;
    onSelect: (id: number) => void;
    onClose: () => void;
    initialTab?: number;
}

function WarrantyCompareModal({ options, selectedId, meta, allFeatures, featureSets, calculatePrice, onSelect, onClose, initialTab }: WarrantyCompareModalProps) {
    const [activeTab, setActiveTab] = React.useState(initialTab ?? 0);

    React.useEffect(() => {
        const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', h);
        document.body.style.overflow = 'hidden';
        return () => { document.removeEventListener('keydown', h); document.body.style.overflow = ''; };
    }, [onClose]);

    const activeOpt = options[activeTab];
    const activePrice = calculatePrice(activeOpt);
    const isActiveSel = selectedId === activeOpt?.id;

    return createPortal(
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-6"
            style={{ background: 'rgba(4,4,16,0.75)', backdropFilter: 'blur(14px)' }}
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}
        >
            <motion.div
                initial={{ opacity: 0, y: 80, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 60, scale: 0.97 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-[94vh] sm:h-auto sm:max-h-[90vh] sm:max-w-3xl flex flex-col overflow-hidden"
                style={{
                    borderRadius: '28px 28px 0 0',
                    boxShadow: `0 -8px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.06)`,
                    background: '#0d0d16',
                }}
            >
                {/* ── drag handle ── */}
                <div className="flex sm:hidden justify-center pt-3 pb-1 flex-shrink-0">
                    <div className="w-10 h-1 rounded-full bg-[#0a0a0a]/20" />
                </div>

                {/* ── Шапка ── */}
                <div className="relative flex items-center justify-between px-5 pt-3 pb-5 flex-shrink-0 overflow-hidden">
                    {/* Glow blobs */}
                    <div className="absolute -right-12 -top-12 w-52 h-52 rounded-full pointer-events-none opacity-20"
                         style={{ background: meta.gradStyle, filter: 'blur(48px)' }} />
                    <div className="absolute -left-8 -bottom-8 w-32 h-32 rounded-full pointer-events-none opacity-10"
                         style={{ background: meta.gradStyle, filter: 'blur(32px)' }} />

                    <div className="relative">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-1" style={{ color: `rgba(${meta.accentRgb}, 0.7)` }}>
                            Выберите подходящий пакет
                        </p>
                        <h2 className="text-[22px] font-black text-white leading-tight tracking-tight">
                            Сравнение пакетов
                        </h2>
                    </div>

                    <div className="relative flex items-center gap-2">
                        <Link href="/warranty" target="_blank"
                            className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all"
                            style={{ background: `rgba(${meta.accentRgb},0.15)`, color: `rgba(${meta.accentRgb === '79,70,229' ? '167,139,250' : '251,113,133'},1)`, border: `1px solid rgba(${meta.accentRgb},0.2)` }}
                        >
                            Подробнее <ArrowRight size={9} />
                        </Link>
                        <button type="button" onClick={onClose}
                            className="w-9 h-9 rounded-full flex items-center justify-center transition-all"
                            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
                        >
                            <X size={15} className="text-white/70" strokeWidth={2.5} />
                        </button>
                    </div>
                </div>

                {/* ── MOBILE: Tab switcher + detail ── */}
                <div className="flex sm:hidden flex-col flex-1 overflow-hidden">
                    {/* Tabs */}
                    <div className="flex gap-2 px-5 pb-4 flex-shrink-0 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                        {options.map((opt, i) => {
                            const isActive = activeTab === i;
                            const p = calculatePrice(opt);
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setActiveTab(i)}
                                    className="flex-shrink-0 flex flex-col items-start px-4 py-3 rounded-2xl transition-all duration-250 relative overflow-hidden"
                                    style={{
                                        background: isActive ? meta.gradStyle : 'rgba(255,255,255,0.05)',
                                        border: isActive ? 'none' : '1px solid rgba(255,255,255,0.08)',
                                        boxShadow: isActive ? `0 8px 24px -6px rgba(${meta.accentRgb},0.5)` : 'none',
                                        minWidth: 110,
                                    }}
                                >
                                    {isActive && (
                                        <div className="absolute inset-0 bg-gradient-to-br from-white/15 to-transparent pointer-events-none" />
                                    )}
                                    <span className="relative text-[11px] font-black tracking-tight" style={{ color: isActive ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.35)' }}>
                                        {opt.title}
                                    </span>
                                    <span className="relative text-[15px] font-black mt-0.5 leading-none" style={{ color: isActive ? '#fff' : 'rgba(255,255,255,0.8)' }}>
                                        {p > 0 ? `+${p.toLocaleString('ru-RU')}` : 'Вкл.'}
                                    </span>
                                    <span className="relative text-[9px] font-bold mt-0.5" style={{ color: isActive ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.3)' }}>
                                        {p > 0 ? 'BYN' : ''}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Feature list — scrollable */}
                    <div className="flex-1 overflow-y-auto px-4" style={{ scrollbarWidth: 'none' }}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.18, ease: 'easeOut' }}
                                className="flex flex-col gap-1.5 pb-4"
                            >
                                {allFeatures.map((feat, fi) => {
                                    const has = featureSets[activeTab].has(feat.toLowerCase());
                                    return (
                                        <div
                                            key={fi}
                                            className="flex items-center gap-3 px-3.5 py-3.5 rounded-2xl"
                                            style={{
                                                background: has
                                                    ? `rgba(${meta.accentRgb}, 0.08)`
                                                    : 'rgba(255,255,255,0.03)',
                                                border: has
                                                    ? `1px solid rgba(${meta.accentRgb}, 0.15)`
                                                    : '1px solid rgba(255,255,255,0.04)',
                                            }}
                                        >
                                            <div
                                                className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0"
                                                style={{
                                                    background: has ? meta.gradStyle : 'rgba(255,255,255,0.06)',
                                                    boxShadow: has ? `0 4px 12px -3px rgba(${meta.accentRgb},0.4)` : 'none',
                                                }}
                                            >
                                                {has
                                                    ? <Check size={13} className="text-white" strokeWidth={3} />
                                                    : <X size={11} strokeWidth={2.5} style={{ color: 'rgba(255,255,255,0.2)' }} />
                                                }
                                            </div>
                                            <span
                                                className="text-[13px] font-semibold leading-snug"
                                                style={{ color: has ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.22)' }}
                                            >
                                                {feat}
                                            </span>
                                        </div>
                                    );
                                })}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* CTA */}
                    <div className="flex-shrink-0 px-4 pt-2 pb-6" style={{ background: 'linear-gradient(to top, #0d0d16 85%, transparent)' }}>
                        {/* Цена над кнопкой */}
                        <div className="flex items-baseline justify-center gap-1.5 mb-3">
                            <span className="text-[26px] font-black leading-none text-white tracking-tight">
                                {activePrice > 0 ? `+${activePrice.toLocaleString('ru-RU')}` : 'Включено'}
                            </span>
                            {activePrice > 0 && (
                                <span className="text-[13px] font-bold" style={{ color: 'rgba(255,255,255,0.4)' }}>BYN</span>
                            )}
                        </div>

                        <motion.button
                            type="button"
                            whileHover={{ scale: 1.015 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ duration: 0.15, ease: 'easeOut' }}
                            onClick={() => { onSelect(activeOpt.id); onClose(); }}
                            className="w-full py-[18px] rounded-2xl text-[15px] font-black text-white flex items-center justify-center gap-2 relative overflow-hidden"
                            style={{
                                background: isActiveSel
                                    ? 'rgba(255,255,255,0.1)'
                                    : meta.gradStyle,
                                boxShadow: isActiveSel
                                    ? '0 0 0 1.5px rgba(255,255,255,0.15)'
                                    : `0 10px 36px -8px rgba(${meta.accentRgb},0.65), inset 0 1.5px 0 rgba(255,255,255,0.25), inset 0 -1px 0 rgba(0,0,0,0.15)`,
                            }}
                        >
                            {/* shimmer sweep */}
                            {!isActiveSel && (
                                <div
                                    className="absolute top-0 left-[-100%] w-1/2 h-full pointer-events-none"
                                    style={{
                                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)',
                                        transform: 'skewX(-18deg)',
                                        animation: 'shimmer 2.8s 1s infinite',
                                    }}
                                />
                            )}
                            {/* bottom depth */}
                            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/15 to-transparent pointer-events-none" />

                            <span className="relative">
                                {isActiveSel ? 'Выбрано' : 'Выбрать пакет'}
                            </span>
                            {isActiveSel
                                ? <Check size={17} strokeWidth={3} className="relative" />
                                : <ArrowRight size={17} strokeWidth={2.5} className="relative" />
                            }
                        </motion.button>
                    </div>

                </div>

                {/* ── DESKTOP: comparison table ── */}
                <div className="hidden sm:flex flex-1 overflow-hidden rounded-2xl mx-4 mb-4" style={{ border: '1px solid rgba(255,255,255,0.06)', background: '#13131f' }}>
                    <div className="flex-1 overflow-auto">
                        <div
                            className="grid min-w-full"
                            style={{ gridTemplateColumns: `minmax(180px, 220px) repeat(${options.length}, minmax(150px, 1fr))` }}
                        >
                            {/* Header Row */}
                            <div className="sticky left-0 top-0 z-30 border-b border-white/5" style={{ height: 110, background: '#13131f' }} />
                            {options.map((opt, oi) => {
                                const price = calculatePrice(opt);
                                const isSel = selectedId === opt.id;
                                const isRec = oi === options.length - 1;
                                return (
                                    <div
                                        key={opt.id}
                                        className="sticky top-0 z-20 flex flex-col justify-between border-b border-l border-white/5 px-4 pt-4 pb-3 overflow-hidden"
                                        style={{ height: 110, background: isSel ? meta.gradStyle : '#1a1a2e' }}
                                    >
                                        {isSel && <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-[#0a0a0a]/10 pointer-events-none" />}
                                        <div className="relative flex flex-col gap-0.5">
                                            {isRec && (
                                                <span className="self-start text-[8px] font-black uppercase tracking-wide px-2 py-0.5 rounded-lg mb-0.5 text-white"
                                                    style={{ background: isSel ? 'rgba(255,255,255,0.2)' : meta.gradStyle }}>
                                                    Выгодный
                                                </span>
                                            )}
                                            <div className="text-[13px] font-black leading-tight" style={{ color: isSel ? '#fff' : 'rgba(255,255,255,0.85)' }}>{opt.title}</div>
                                        </div>
                                        <div>
                                            <div className="text-[22px] font-black leading-none" style={{ color: isSel ? '#fff' : 'rgba(255,255,255,0.9)' }}>
                                                {price > 0 ? `+${price.toLocaleString('ru-RU')}` : 'Вкл.'}
                                            </div>
                                            {price > 0 && <div className="text-[9px] font-bold mt-0.5" style={{ color: isSel ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.3)' }}>BYN</div>}
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Feature Rows */}
                            {allFeatures.map((feat, fi) => (
                                <React.Fragment key={fi}>
                                    <div
                                        className="sticky left-0 z-10 flex items-center px-4 py-3 border-b border-white/5"
                                        style={{ minHeight: 52, background: fi % 2 === 0 ? '#13131f' : '#111120' }}
                                    >
                                        <span className="text-[12px] font-medium leading-snug" style={{ color: 'rgba(255,255,255,0.45)' }}>{feat}</span>
                                    </div>
                                    {options.map((opt, oi) => {
                                        const has = featureSets[oi].has(feat.toLowerCase());
                                        const isSel = selectedId === opt.id;
                                        return (
                                            <div
                                                key={`${opt.id}-${fi}`}
                                                className="flex items-center justify-center border-b border-l border-white/5"
                                                style={{
                                                    minHeight: 52,
                                                    background: isSel
                                                        ? `rgba(${meta.accentRgb}, ${fi % 2 === 0 ? '0.07' : '0.04'})`
                                                        : (fi % 2 === 0 ? '#13131f' : '#111120'),
                                                }}
                                            >
                                                {has ? (
                                                    <div className="w-[26px] h-[26px] rounded-xl flex items-center justify-center"
                                                        style={{ background: isSel ? meta.gradStyle : 'rgba(255,255,255,0.08)', boxShadow: isSel ? `0 4px 12px -4px rgba(${meta.accentRgb},0.5)` : 'none' }}
                                                    >
                                                        <Check size={12} strokeWidth={3} style={{ color: isSel ? '#fff' : 'rgba(255,255,255,0.5)' }} />
                                                    </div>
                                                ) : (
                                                    <div className="w-4 h-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }} />
                                                )}
                                            </div>
                                        );
                                    })}
                                </React.Fragment>
                            ))}

                            {/* Action Row */}
                            <div className="sticky left-0 bottom-0 z-30 border-t border-white/5" style={{ height: 72, background: '#13131f' }} />
                            {options.map((opt) => {
                                const isSel = selectedId === opt.id;
                                return (
                                    <div key={`action-${opt.id}`}
                                        className="sticky bottom-0 z-20 px-3 flex items-center justify-center border-l border-t border-white/5"
                                        style={{ height: 72, background: isSel ? `rgba(${meta.accentRgb}, 0.06)` : '#13131f' }}
                                    >
                                        <button type="button"
                                            onClick={() => { onSelect(opt.id); onClose(); }}
                                            className="w-full py-2.5 rounded-xl text-[12px] font-black transition-all"
                                            style={isSel
                                                ? { background: meta.gradStyle, color: '#fff', boxShadow: `0 6px 18px -6px rgba(${meta.accentRgb},0.5)` }
                                                : { background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.08)' }
                                            }
                                        >
                                            {isSel
                                                ? <span className="flex items-center justify-center gap-1"><Check size={12} strokeWidth={3} /> Выбрано</span>
                                                : <span className="flex items-center justify-center gap-1">Выбрать <ArrowRight size={11} /></span>
                                            }
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </motion.div>
        </motion.div>,
        document.body
    );
}

// ─── WarrantySectionSingle ────────────────────────────────────────────────────

interface WarrantySectionSingleProps {
    group: AddonGroup;
    selectedId: number | undefined;
    meta: ReturnType<typeof getGroupMeta>;
    calculatePrice: (opt: AddonOption) => number;
    onSelect: (id: number) => void;
    onDeselect?: () => void;
}

function WarrantySectionSingle({ group, selectedId, meta, calculatePrice, onSelect, onDeselect }: WarrantySectionSingleProps) {
    const [open, setOpen] = React.useState(false);
    const [compareOpen, setCompareOpen] = React.useState(false);
    const [compareInitialTab, setCompareInitialTab] = React.useState<number | undefined>(undefined);
    const Icon = meta.Icon;

    const recommendedId = group.options.find(o => o.isRecommended)?.id;
    const allFeatures = buildFeatureUnion(group.options);
    const featureSets = group.options.map(opt =>
        new Set(parseFeatures(opt.description || '').map(f => f.toLowerCase()))
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-[#0a0a0a] rounded-[2rem] sm:rounded-[2.5rem] border border-zinc-800 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.08)]"
        >
            {/* Заголовок */}
            <button type="button" onClick={() => setOpen(v => !v)} className="w-full flex items-center gap-3 sm:gap-4 p-4 sm:p-6 text-left">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-[16px] ${meta.bgClass} text-white flex items-center justify-center flex-shrink-0 ${meta.shadowClass}`}>
                    <Icon size={20} strokeWidth={2} />
                </div>
                <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
                    <h3 className="font-bold text-white text-[18px] tracking-tight">{group.title}</h3>
                    {group.isRequired && <span className={`${meta.textPrimaryCls} ${meta.bgPrimaryLightCls} text-[10px] uppercase font-bold px-2.5 py-1 rounded-md tracking-wider`}>Обязательно</span>}
                </div>
                <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }} className="text-gray-400 inline-flex flex-shrink-0">
                    <ChevronDown size={20} strokeWidth={2} />
                </motion.span>
            </button>

            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        key="body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
                        style={{ overflow: 'hidden' }}
                    >
                        <div className="px-3 sm:px-6 pb-6 sm:pb-7 pt-1 flex flex-col gap-3">
                            {/* Слайдер */}
                            <WarrantySlider
                                options={group.options}
                                allFeatures={allFeatures}
                                featureSets={featureSets}
                                selectedId={selectedId}
                                meta={meta}
                                calculatePrice={calculatePrice}
                                recommendedId={recommendedId}
                                onSelect={onSelect}
                                onDeselect={!group.isRequired ? onDeselect : undefined}
                                onOpenCompare={group.options.length > 1 ? (idx) => { setCompareInitialTab(idx); setCompareOpen(true); } : undefined}
                            />

                            {/* Сравнить */}
                            {group.options.length > 1 && (
                                <div className="compare-btn-outer relative mt-1">
                                    {/* Пульсирующий glow снизу */}
                                    <div
                                        className="compare-btn-glow absolute inset-[-2px] pointer-events-none"
                                        style={{
                                            background: meta.gradStyle,
                                            filter: 'blur(18px)',
                                            borderRadius: 28,
                                        }}
                                    />

                                    {/* Обёртка с вращающимся бордером */}
                                    <div
                                        className="compare-btn-wrapper relative overflow-hidden"
                                        style={{ padding: '2.5px', borderRadius: 22 }}
                                    >
                                        {/* Вращающийся conic — комета из двух точек */}
                                        <div
                                            className="compare-btn-spinner absolute pointer-events-none"
                                            style={{
                                                inset: '-110%',
                                                width: '320%',
                                                height: '320%',
                                                background: `conic-gradient(
                                                    from 0deg,
                                                    transparent 0deg,
                                                    rgba(${meta.accentRgb}, 0.3) 55deg,
                                                    white 90deg,
                                                    rgba(255,255,255,0.9) 105deg,
                                                    rgba(${meta.accentRgb}, 0.3) 135deg,
                                                    transparent 180deg,
                                                    transparent 235deg,
                                                    rgba(${meta.accentRgb}, 0.15) 270deg,
                                                    rgba(255,255,255,0.5) 285deg,
                                                    rgba(${meta.accentRgb}, 0.15) 300deg,
                                                    transparent 340deg,
                                                    transparent 360deg
                                                )`,
                                            }}
                                        />

                                        {/* Кнопка */}
                                        <motion.button
                                            type="button"
                                            onClick={() => setCompareOpen(true)}
                                            whileHover={{ scale: 1.01 }}
                                            whileTap={{ scale: 0.97 }}
                                            transition={{ duration: 0.14, ease: 'easeOut' }}
                                            className="relative w-full flex items-center justify-center gap-2.5 py-[11px] text-[13px] font-black text-white tracking-[0.04em] overflow-hidden"
                                            style={{
                                                background: meta.gradStyle,
                                                borderRadius: 18,
                                                boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(0,0,0,0.12)`,
                                            }}
                                        >
                                            {/* Шиммер */}
                                            <div
                                                className="absolute top-0 left-[-100%] w-1/2 h-full pointer-events-none"
                                                style={{
                                                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)',
                                                    transform: 'skewX(-20deg)',
                                                    animation: 'shimmer 3s 0.6s infinite',
                                                }}
                                            />
                                            {/* Тень снизу (глубина) */}
                                            <div
                                                className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                                                style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.12), transparent)' }}
                                            />
                                            <Layers size={15} strokeWidth={2.5} style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))' }} />
                                            <span style={{ textShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>Сравнить все пакеты</span>
                                            {/* Маленькая стрелка */}
                                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))' }}>
                                                <path d="M2.5 7h9M8 3.5L11.5 7 8 10.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </motion.button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {compareOpen && (
                    <WarrantyCompareModal
                        options={group.options}
                        selectedId={selectedId}
                        meta={meta}
                        allFeatures={allFeatures}
                        featureSets={featureSets}
                        calculatePrice={calculatePrice}
                        onSelect={onSelect}
                        onClose={() => { setCompareOpen(false); setCompareInitialTab(undefined); }}
                        initialTab={compareInitialTab}
                    />
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// ─── AccordionOption ──────────────────────────────────────────────────────────

interface AccordionOptionProps {
    option: AddonOption;
    isSelected: boolean;
    priceLabel: string;
    meta: ReturnType<typeof getGroupMeta>;
    onSelect: () => void;
    defaultOpen?: boolean;
}

function AccordionOption({ option, isSelected, priceLabel, meta, onSelect, defaultOpen = false }: AccordionOptionProps) {
    const [open, setOpen] = React.useState(defaultOpen);
    const hasBody = !!(option.description || option.priceValue);

    return (
        <div className={`rounded-2xl border-[1.5px] overflow-hidden transition-all duration-500 ${isSelected ? `${meta.borderPrimaryCls} ${meta.bgPrimaryLightCls}/40 ${meta.shadowPrimaryCls}` : 'border-zinc-800 bg-[#0a0a0a] hover:border-indigo-100 hover:bg-[#111111]/30 shadow-sm hover:shadow-md'}`}>
            <button type="button" onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between gap-3 p-3 sm:p-4 text-left">
                <div className="flex flex-col gap-0.5 min-w-0">
                    <span className={`text-[14px] sm:text-[15px] font-black leading-tight tracking-tight ${isSelected ? 'text-white' : 'text-gray-200'}`}>{option.title}</span>
                    {!open && !isSelected && option.priceValue && (
                        <span className="text-[11px] font-bold text-gray-400 tabular-nums">{priceLabel}</span>
                    )}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                    {hasBody && (
                        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }} className="text-gray-300">
                            <ChevronDown size={18} strokeWidth={2.5} />
                        </motion.div>
                    )}
                    <div onClick={e => { e.stopPropagation(); onSelect(); }} className={`relative w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${isSelected ? `${meta.bgPrimaryCls} shadow-lg scale-110` : 'border-2 border-zinc-700'}`}>
                        {isSelected ? (
                            <>
                                <div className={`absolute inset-0 rounded-full ${meta.bgPrimaryCls} blur-md opacity-40 animate-pulse`} />
                                <Check size={14} strokeWidth={4} className="text-white relative z-10" />
                            </>
                        ) : (
                            <div className="w-2 h-2 rounded-full bg-[#1a1a1a]" />
                        )}
                    </div>
                </div>
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div key="body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }} style={{ overflow: 'hidden' }}>
                        <div className="px-3 sm:px-4 pb-4 flex flex-col gap-3">
                            {option.description && (
                                <div className="text-[12px] sm:text-[13px] leading-relaxed text-gray-500/90 font-medium [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:space-y-1 [&>p]:mb-1.5" dangerouslySetInnerHTML={{ __html: option.description }} />
                            )}
                            <div className="flex items-center justify-between gap-4 mt-1">
                                <span className={`inline-flex px-3 py-1 rounded-lg text-[12px] font-black tracking-tight ${isSelected ? `${meta.bgPrimaryCls} text-white` : 'bg-[#1a1a1a] text-gray-300'}`}>
                                    {priceLabel}
                                </span>
                                {isSelected && (
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${meta.textPrimaryCls} animate-pulse`}>Активно</span>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ─── GroupAccordion ───────────────────────────────────────────────────────────

interface GroupAccordionProps { group: AddonGroup; meta: ReturnType<typeof getGroupMeta>; Icon: React.ElementType; delay?: number; children: React.ReactNode; }

function GroupAccordion({ group, meta, Icon, delay = 0, children }: GroupAccordionProps) {
    const [open, setOpen] = React.useState(false);
    return (
        <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.5, delay, ease: [0.23, 1, 0.32, 1] }} 
            className="bg-[#0a0a0a]/80 backdrop-blur-md rounded-[2rem] sm:rounded-[2.5rem] border border-zinc-800 shadow-[0_15px_45px_-15px_rgba(0,0,0,0.06)] overflow-hidden transition-all duration-500 hover:shadow-[0_25px_60px_-20px_rgba(0,0,0,0.1)] hover:border-indigo-100/50"
        >
            <button type="button" onClick={() => setOpen(v => !v)} className="w-full flex items-center gap-3 sm:gap-4 p-4 sm:p-6 text-left group/btn">
                <div className={`w-11 h-11 sm:w-14 sm:h-14 rounded-2xl sm:rounded-[20px] ${meta.bgClass} text-white flex items-center justify-center flex-shrink-0 ${meta.shadowClass} relative overflow-hidden transition-transform group-hover/btn:scale-110 duration-500`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-60" />
                    <Icon size={22} strokeWidth={2.5} className="relative z-10" />
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-black text-white text-[18px] sm:text-[20px] tracking-tight leading-none">{group.title}</h3>
                        {group.isRequired && (
                            <span className="bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shadow-md shadow-rose-500/20">Обязательно</span>
                        )}
                    </div>
                    <span className="text-[12px] sm:text-[13px] text-gray-400 font-bold mt-1 opacity-70 group-hover/btn:opacity-100 transition-opacity">
                        {open ? 'Свернуть детали' : 'Просмотреть варианты'}
                    </span>
                </div>
                <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }} className="w-10 h-10 rounded-full bg-[#111111] flex items-center justify-center text-gray-300 group-hover/btn:bg-indigo-50 group-hover/btn:text-indigo-400 transition-colors">
                    <ChevronDown size={22} strokeWidth={2.5} />
                </motion.div>
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div key="body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }} style={{ overflow: 'hidden' }}>
                        <div className="px-4 sm:px-6 pb-4 sm:pb-6">{children}</div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// ─── MobileAddonItem ──────────────────────────────────────────────────────────

interface MobileAddonItemProps {
    option: AddonOption;
    isSelected: boolean;
    priceLabel: string;
    meta: ReturnType<typeof getGroupMeta>;
    onSelect: () => void;
    type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE';
}

function MobileAddonItem({ option, isSelected, priceLabel, meta, onSelect, type }: MobileAddonItemProps) {
    const [open, setOpen] = React.useState(false);
    const hasBody = !!(option.description || option.priceValue);

    return (
        <motion.div
            initial={false}
            className={`group relative flex flex-col rounded-[1.5rem] border-[1.5px] transition-all duration-500 overflow-hidden ${
                isSelected
                    ? `bg-[#0a0a0a] ${meta.borderPrimaryCls} shadow-[0_15px_35px_-10px_rgba(${meta.accentRgb},0.2)] ring-1 ring-${meta.accentRgb}/10`
                    : 'bg-[#111111]/50 border-zinc-800/50 hover:bg-[#0a0a0a] hover:border-indigo-200 hover:shadow-lg focus:outline-none'
            }`}
        >
            <div className={`absolute inset-0 rounded-[1.5rem] transition-opacity duration-700 pointer-events-none ${isSelected ? `bg-gradient-to-br from-${meta.accentRgb}/5 to-transparent opacity-100` : 'opacity-0'}`} />

            <div className="relative z-10 flex items-center gap-4 p-4" onClick={() => setOpen(!open)}>
                {/* Left: Enhanced Icon Box */}
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white ${meta.bgClass} shadow-lg shadow-${meta.accentRgb}/20 flex-shrink-0 relative overflow-hidden transition-transform group-hover:scale-105`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-60" />
                    <meta.Icon size={20} strokeWidth={2.5} className="relative z-10" />
                </div>

                {/* Center: Info Area */}
                <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-black text-white leading-tight mb-1 tracking-tight">
                        {option.title}
                    </div>
                    <div className={`text-[11px] font-black flex items-center gap-2 ${isSelected ? meta.textPrimaryCls : 'text-gray-400'}`}>
                        <span>{priceLabel}</span>
                        {hasBody && (
                            <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }} className="opacity-40">
                                <ChevronDown size={14} strokeWidth={2.5} />
                            </motion.div>
                        )}
                    </div>
                </div>

                {/* Right: Selection Indicator */}
                <div className="flex-shrink-0 ml-1" onClick={e => { e.stopPropagation(); onSelect(); }}>
                    <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
                        isSelected ? `${meta.borderPrimaryCls} bg-[#0a0a0a] shadow-inner` : 'border-zinc-700 bg-[#0a0a0a] shadow-sm'
                    }`}>
                        {isSelected && (
                            <motion.div
                                initial={{ scale: 0, rotate: -45 }}
                                animate={{ scale: 1, rotate: 0 }}
                                className={`w-4 h-4 rounded-full ${meta.bgPrimaryCls} flex items-center justify-center shadow-lg shadow-${meta.accentRgb}/40`}
                            >
                                <Check size={10} strokeWidth={5} className="text-white" />
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>

            <AnimatePresence initial={false}>
                {open && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }} 
                        animate={{ height: 'auto', opacity: 1 }} 
                        exit={{ height: 0, opacity: 0 }} 
                        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                        className="relative z-10 overflow-hidden"
                    >
                        <div className="px-5 pb-5">
                            {option.description && (
                                <div className="text-[12px] leading-relaxed text-gray-500/90 font-medium [&>p]:mb-1.5" dangerouslySetInnerHTML={{ __html: option.description }} />
                            )}
                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-zinc-800">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase ${isSelected ? `${meta.bgPrimaryCls} text-white` : 'bg-[#1a1a1a] text-gray-500'}`}>
                                    {priceLabel}
                                </span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onSelect(); }}
                                    className={`px-4 py-2 rounded-xl text-[11px] font-black transition-all ${
                                        isSelected 
                                            ? 'bg-gray-900 text-white shadow-lg shadow-black/20' 
                                            : `bg-[#0a0a0a] border-2 ${meta.borderPrimaryCls} ${meta.textPrimaryCls} hover:bg-[#111111]`
                                    }`}
                                >
                                    {isSelected ? 'Убрать' : 'Выбрать'}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// ─── ProductAddons ────────────────────────────────────────────────────────────

export function ProductAddons({ addons, basePrice, selectedMap, onChange }: ProductAddonsProps) {
    if (!addons || addons.length === 0) return null;

    const calculatePrice = (option: AddonOption) => {
        const base = Number(basePrice) || 0;
        const val = Number(option.priceValue) || 0;
        return option.priceType === 'FIXED' ? val : (base * val) / 100;
    };

    const toggleAddon = (group: AddonGroup, optionId: number) => {
        const selected = selectedMap[group.id] || [];
        const isSelected = selected.includes(optionId);

        if (group.type === 'SINGLE_CHOICE') {
            onChange(group.id, isSelected ? [] : [optionId]);
        } else {
            onChange(group.id, isSelected ? selected.filter(id => id !== optionId) : [...selected, optionId]);
        }
    };

    return (
        <div className="flex flex-col gap-4 sm:gap-5 mt-6 sm:mt-8 mb-6 sm:mb-8">
            {addons.map((group) => {
                const selected = selectedMap[group.id] || [];
                const meta = getGroupMeta(group.title, group.type);

                if (group.displayType === 'CHIPS') {
                    return (
                        <div key={group.id} className="mt-2 first:mt-0">
                            <div className="flex items-center justify-between mb-3 px-1">
                                <h3 className="text-[15px] font-bold text-white leading-tight">
                                    {group.title}
                                    {group.isRequired && <span className="text-red-500 ml-1" title="Обязательно">*</span>}
                                </h3>
                                {group.type === 'MULTIPLE_CHOICE' && (
                                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Несколько</span>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {group.options.map((opt) => {
                                    const isSel = selected.includes(opt.id);
                                    const price = calculatePrice(opt);
                                    const priceText = price === 0 ? 'Бесплатно' : `+ ${formatPrice(price)}`;

                                    return (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => toggleAddon(group, opt.id)}
                                            className={`
                                                relative flex flex-col items-center justify-center min-w-[90px] px-4 py-3 
                                                rounded-xl border-[2.5px] transition-all duration-200
                                                ${isSel
                                                    ? `${meta.borderPrimaryCls} ${meta.bgPrimaryLightCls}/40 shadow-sm`
                                                    : 'border-zinc-800 bg-[#0a0a0a] hover:border-zinc-700'
                                                }
                                            `}
                                        >
                                            {opt.isRecommended && (
                                                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-amber-400 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter shadow-sm z-10 border border-white">
                                                    Хит
                                                </div>
                                            )}

                                            <span className={`text-[12px] font-bold leading-tight mb-1 ${isSel ? 'text-white' : 'text-gray-300'}`}>
                                                {opt.title}
                                            </span>

                                            <span className={`text-[10px] font-black ${isSel ? meta.textPrimaryCls : 'text-gray-400'}`}>
                                                {priceText}
                                            </span>

                                            {isSel && (
                                                <div className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${meta.bgPrimaryCls}`}>
                                                    <Check size={10} className="text-white" strokeWidth={4} />
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                }

                // Default / Accordion / List modes
                
                // Mobile version: always a clean list
                return (
                    <div key={group.id} className="flex flex-col gap-3">
                        {/* Mobile: Clean List Header */}
                        <div className="sm:hidden flex items-center justify-between px-1 mb-1">
                            <h3 className="text-[15px] font-bold text-white leading-tight">
                                {group.title}
                                {group.isRequired && <span className="text-red-500 ml-1">*</span>}
                            </h3>
                            {group.type === 'MULTIPLE_CHOICE' && (
                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Несколько</span>
                            )}
                        </div>

                        {/* Unified Content Container */}
                        <div className="flex flex-col gap-2">
                             {group.id === addons.find(a => a.title.toLowerCase().includes('гарант') || a.title.toLowerCase().includes('защит'))?.id ? (
                                <WarrantySectionSingle
                                    group={group}
                                    selectedId={selected[0]}
                                    meta={meta}
                                    calculatePrice={calculatePrice}
                                    onSelect={(id) => onChange(group.id, [id])}
                                    onDeselect={() => onChange(group.id, [])}
                                />
                             ) : (
                                group.type === 'SINGLE_CHOICE' ? (
                                    <div className="flex flex-col gap-2">
                                        {/* Mobile view of specialized groups can still use the same structure */}
                                        <div className="sm:hidden">
                                            {group.options.map((opt) => (
                                                <MobileAddonItem
                                                    key={opt.id}
                                                    option={opt}
                                                    isSelected={selected.includes(opt.id)}
                                                    priceLabel={calculatePrice(opt) > 0 ? `+ ${formatPrice(calculatePrice(opt))}` : 'Бесплатно'}
                                                    meta={meta}
                                                    onSelect={() => toggleAddon(group, opt.id)}
                                                    type={group.type}
                                                />
                                            ))}
                                        </div>
                                        <div className="hidden sm:block">
                                            <WarrantySectionSingle
                                                group={group}
                                                selectedId={selected[0]}
                                                meta={meta}
                                                calculatePrice={calculatePrice}
                                                onSelect={(id) => onChange(group.id, [id])}
                                                onDeselect={() => onChange(group.id, [])}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-2">
                                        <div className="sm:hidden">
                                             {group.options.map((opt) => (
                                                <MobileAddonItem
                                                    key={opt.id}
                                                    option={opt}
                                                    isSelected={selected.includes(opt.id)}
                                                    priceLabel={calculatePrice(opt) > 0 ? `+ ${formatPrice(calculatePrice(opt))}` : 'Бесплатно'}
                                                    meta={meta}
                                                    onSelect={() => toggleAddon(group, opt.id)}
                                                    type={group.type}
                                                />
                                            ))}
                                        </div>
                                        <div className="hidden sm:block">
                                            <GroupAccordion group={group} meta={meta} Icon={meta.Icon}>
                                                <div className="flex flex-col gap-2.5">
                                                    {group.options.map(option => {
                                                        const isSelected = selected.includes(option.id);
                                                        const price = calculatePrice(option);
                                                        return (
                                                            <AccordionOption
                                                                key={option.id}
                                                                option={option}
                                                                isSelected={isSelected}
                                                                priceLabel={price > 0 ? `+ ${formatPrice(price)}` : 'Бесплатно'}
                                                                meta={meta}
                                                                onSelect={() => toggleAddon(group, option.id)}
                                                            />
                                                        );
                                                    })}
                                                </div>
                                            </GroupAccordion>
                                        </div>
                                    </div>
                                )
                             )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default ProductAddons;
