'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';

interface MultiRangeSliderProps {
    min: number;
    max: number;
    step?: number;
    minVal: number;
    maxVal: number;
    onChange: (values: { min: number; max: number }) => void;
}

const MultiRangeSlider: React.FC<MultiRangeSliderProps> = ({
    min,
    max,
    step = 1,
    minVal,
    maxVal,
    onChange
}) => {
    const range = useRef<HTMLDivElement>(null);

    const getPercent = useCallback(
        (value: number) => {
            if (max <= min) return 0;
            return Math.round(((value - min) / (max - min)) * 100);
        },
        [min, max]
    );

    useEffect(() => {
        const minPercent = getPercent(minVal);
        const maxPercent = getPercent(maxVal);

        if (range.current) {
            range.current.style.left = `${minPercent}%`;
            range.current.style.width = `${maxPercent - minPercent}%`;
        }
    }, [minVal, maxVal, getPercent]);

    return (
        <div className="relative h-2 w-full">
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={minVal}
                onChange={(e) => {
                    const value = Math.min(Number(e.target.value), maxVal - step);
                    onChange({ min: value, max: maxVal });
                }}
                className="absolute w-full h-2 appearance-none bg-transparent pointer-events-none z-[3] [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md"
            />
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={maxVal}
                onChange={(e) => {
                    const value = Math.max(Number(e.target.value), minVal + step);
                    onChange({ min: minVal, max: value });
                }}
                className="absolute w-full h-2 appearance-none bg-transparent pointer-events-none z-[4] [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md"
            />

            <div className="absolute h-2 w-full rounded-full bg-zinc-800 z-[1]" />
            <div ref={range} className="absolute h-2 rounded-full bg-primary z-[2]" />
        </div>
    );
};

export default MultiRangeSlider;
