'use client';

import React, { useState } from 'react';

interface SingleRangeSliderProps {
    min: number;
    max: number;
    step?: number;
    value?: number;
    onChange: (value: number) => void;
}

export const SingleRangeSlider: React.FC<SingleRangeSliderProps> = ({
    min,
    max,
    step = 1,
    value = min,
    onChange
}) => {
    const [currentValue, setCurrentValue] = useState(value);
    const percent = ((currentValue - min) / (max - min)) * 100;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = Number(e.target.value);
        setCurrentValue(newValue);
        onChange(newValue);
    };

    return (
        <div className="relative w-full h-2">
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={currentValue}
                onChange={handleChange}
                className="absolute w-full h-2 appearance-none bg-transparent cursor-pointer z-[2] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md"
            />
            <div className="absolute h-2 w-full rounded-full bg-zinc-800" />
            <div
                className="absolute h-2 rounded-full bg-primary"
                style={{ width: `${percent}%` }}
            />
        </div>
    );
};
