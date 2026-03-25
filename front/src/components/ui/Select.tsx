'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';

interface Option {
    value: string;
    label: string;
}

interface SelectProps {
    options: Option[];
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
}

export const Select: React.FC<SelectProps> = ({
    options,
    value,
    onChange,
    placeholder = 'Выберите...'
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedOption = options.find(opt => opt.value === value);

    return (
        <div ref={containerRef} className="relative min-w-[200px] font-work">
            <button
                type="button"
                className={`w-full h-12 px-4 bg-[#0a0a0a] border rounded-xl flex items-center justify-between cursor-pointer transition-all duration-200 text-sm text-gray-200 select-none ${isOpen
                    ? 'border-primary shadow-[0_0_0_4px_rgba(225,29,72,0.2)]'
                    : 'border-zinc-700 hover:border-zinc-600'
                    }`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className={selectedOption ? 'text-white' : 'text-gray-500'}>
                    {selectedOption?.label || placeholder}
                </span>
                <ChevronDown
                    size={18}
                    className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180 text-primary' : ''}`}
                />
            </button>

            <AnimatePresence>
                {isOpen ? <motion.div
                    className="absolute top-[calc(100%+8px)] left-0 w-full bg-[#111111] rounded-xl shadow-[0_16px_48px_rgba(0,0,0,0.5)] border border-zinc-700 overflow-hidden z-50 p-1.5"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                >
                    {options.map((option) => (
                        <div
                            key={option.value}
                            className={`py-2.5 px-3 text-sm cursor-pointer rounded-lg transition-all duration-200 flex items-center justify-between ${value === option.value
                                ? 'bg-primary/15 text-primary font-medium'
                                : 'text-gray-300 hover:bg-[#0a0a0a]/5 hover:text-white'
                                }`}
                            onClick={() => {
                                onChange?.(option.value);
                                setIsOpen(false);
                            }}
                            role="option"
                            aria-selected={value === option.value}
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    onChange?.(option.value);
                                    setIsOpen(false);
                                }
                            }}
                        >
                            {option.label}
                            {value === option.value && (
                                <Check size={16} className="text-primary" />
                            )}
                        </div>
                    ))}
                </motion.div> : null}
            </AnimatePresence>
        </div>
    );
};
