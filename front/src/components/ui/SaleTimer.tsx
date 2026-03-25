'use client';

import { Clock } from 'lucide-react';
import React, { useState, useEffect } from 'react';

interface SaleTimerProps {
    endDate: Date;
    label?: string;
}

export const SaleTimer: React.FC<SaleTimerProps> = ({ endDate, label = 'До конца акции' }) => {
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date().getTime();
            const distance = endDate.getTime() - now;

            if (distance > 0) {
                setTimeLeft({
                    days: Math.floor(distance / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                    minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
                    seconds: Math.floor((distance % (1000 * 60)) / 1000)
                });
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [endDate]);

    return (
        <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 h-10 rounded-full bg-[#0a0a0a]/20 flex items-center justify-center backdrop-blur-md shadow-inner border border-white/10 shrink-0">
                <Clock className="text-white" size={20} />
            </div>
            <div>
                <span className="text-xs font-medium text-white/80 uppercase tracking-wider mb-1 block">{label}</span>
                <div className="flex items-start gap-1 md:gap-3">
                    {[
                        { value: timeLeft.days, label: 'дн' },
                        { value: timeLeft.hours, label: 'ч' },
                        { value: timeLeft.minutes, label: 'мин' },
                        { value: timeLeft.seconds, label: 'сек' }
                    ].map((item, index) => (
                        <div key={item.label} className="flex items-start">
                            <div className="flex flex-col items-center w-[30px] md:w-[40px]">
                                <span className="text-xl md:text-3xl font-black text-white tabular-nums leading-none tracking-tight drop-shadow-sm block">
                                    {String(item.value).padStart(2, '0')}
                                </span>
                                <span className="text-[10px] text-white/60 font-medium block mt-0.5">{item.label}</span>
                            </div>
                            {index < 3 && (
                                <span className="text-white/40 text-lg md:text-xl mx-0.5 md:mx-2 font-light animate-pulse mt-[2px] md:mt-1">:</span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
