'use client';

import { Check } from 'lucide-react';
import React from 'react';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: React.ReactNode;
    variant?: 'default' | 'light';
}

export const Checkbox: React.FC<CheckboxProps> = ({ label, className, disabled, variant = 'default', ...props }) => {
    const variantClasses = variant === 'light'
        ? 'text-white/80'
        : 'text-gray-600';

    return (
        <label className={`inline-flex items-center gap-3 cursor-pointer select-none relative ${variantClasses} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className || ''}`}>
            <input
                type="checkbox"
                className="peer absolute opacity-0 w-0 h-0"
                disabled={disabled}
                {...props}
            />
            <div className={`w-5 h-5 border-2 rounded-md flex items-center justify-center transition-all duration-200 flex-shrink-0 
                ${variant === 'light' ? 'border-white/50 bg-[#0a0a0a]/10' : 'border-zinc-700 bg-[#0a0a0a]'} 
                peer-hover:border-primary peer-hover:shadow-[0_0_0_4px_rgba(255,107,0,0.1)]
                peer-checked:bg-primary peer-checked:border-primary
                peer-focus-visible:shadow-[0_0_0_4px_rgba(255,107,0,0.2)]
                peer-disabled:bg-[#1a1a1a] peer-disabled:border-zinc-700 peer-disabled:cursor-not-allowed`}>
                <Check size={14} strokeWidth={3} className="text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
            </div>
            {label ? <span className="text-sm leading-tight">{label}</span> : null}
        </label>
    );
};
