'use client';

import { Calculator } from 'lucide-react';
import React, { useRef, useState } from 'react';

interface CreditCalculatorProps {
    price: number;
}

const OPTIONS = [6, 12, 18, 24, 36, 48, 60];

export const CreditCalculator: React.FC<CreditCalculatorProps> = ({ price }) => {
    const [months, setMonths] = useState(60);
    const trackRef = useRef<HTMLDivElement>(null);
    const isDragging = useRef(false);

    const basePayment = price / months;
    const monthlyPayment = (basePayment * 1.06).toFixed(2);
    const activeIdx = OPTIONS.indexOf(months);

    const getIndexFromClientX = (clientX: number): number => {
        if (!trackRef.current) return activeIdx;
        const rect = trackRef.current.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        return Math.round(ratio * (OPTIONS.length - 1));
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        isDragging.current = true;
        // Capture so movement is tracked even outside the element
        e.currentTarget.setPointerCapture(e.pointerId);
        setMonths(OPTIONS[getIndexFromClientX(e.clientX)]);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDragging.current) return;
        setMonths(OPTIONS[getIndexFromClientX(e.clientX)]);
    };

    const handlePointerUp = () => {
        isDragging.current = false;
    };

    return (
        <div className="bg-[#0a0a0a] border border-zinc-800/80 rounded-[2rem] shadow-[0_2px_20px_-8px_rgba(0,0,0,0.05)] overflow-hidden">

            {/* Header */}
            <div className="flex items-center gap-2.5 px-5 pt-5 pb-4 border-b border-gray-50">
                <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-primary flex-shrink-0">
                    <Calculator size={16} strokeWidth={2} />
                </div>
                <span className="font-bold text-gray-300 text-[13px] uppercase tracking-wider">Оплата частями</span>
            </div>

            {/* Monthly payment — main focus */}
            <div className="px-5 pt-5 pb-4">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Ежемесячный платёж</p>
                <div className="flex items-baseline gap-2">
                    <span className="text-[2.75rem] leading-none font-black tracking-tight text-white">
                        {monthlyPayment}
                    </span>
                    <span className="text-xl font-semibold text-gray-400">BYN</span>
                </div>
                <p className="text-[12px] text-gray-400 mt-1.5">
                    за <span className="font-bold text-gray-600">{months} месяцев</span>
                </p>
            </div>

            {/* Slider */}
            <div className="px-5 pb-6">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">*Информация носит справочный характер</span>
                </div>

                <div
                    ref={trackRef}
                    className="relative select-none"
                    style={{ height: 64, touchAction: 'none', cursor: 'pointer' }}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    role="slider"
                    aria-valuemin={OPTIONS[0]}
                    aria-valuemax={OPTIONS[OPTIONS.length - 1]}
                    aria-valuenow={months}
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                            const next = Math.min(activeIdx + 1, OPTIONS.length - 1);
                            setMonths(OPTIONS[next]);
                        }
                        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                            const prev = Math.max(activeIdx - 1, 0);
                            setMonths(OPTIONS[prev]);
                        }
                    }}
                >
                    {/* Track background */}
                    <div className="absolute left-0 right-0 h-1.5 bg-[#1a1a1a] rounded-full top-1/2 -translate-y-1/2 pointer-events-none" />

                    {/* Active fill */}
                    <div
                        className="absolute left-0 h-1.5 bg-gradient-to-r from-primary to-primary/80 rounded-full top-1/2 -translate-y-1/2 pointer-events-none transition-all duration-150 ease-out shadow-[0_2px_8px_-2px_rgba(var(--color-primary-rgb),0.5)]"
                        style={{ width: `${(activeIdx / (OPTIONS.length - 1)) * 100}%` }}
                    />

                    {/* Dots + labels */}
                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
                        {OPTIONS.map((option, idx) => {
                            const isActive = option === months;
                            const isPassed = idx < activeIdx;
                            return (
                                <div key={option} className="relative flex flex-col items-center">
                                    <div className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${isActive
                                        ? 'bg-[#0a0a0a] border-[4px] border-primary scale-[1.4] shadow-[0_4px_12px_-2px_rgba(var(--color-primary-rgb),0.5)]'
                                        : isPassed
                                            ? 'bg-primary/40 border-2 border-primary/20 scale-75'
                                            : 'bg-[#0a0a0a] border-2 border-zinc-700 scale-75'
                                        }`} />
                                    <span className={`absolute top-5 text-[10px] font-semibold transition-colors duration-200 ${isActive ? 'text-gray-200' : 'text-gray-400'
                                        }`}>
                                        {option}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};
