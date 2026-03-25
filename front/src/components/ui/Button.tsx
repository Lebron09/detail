import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'dark' | 'outline' | 'ghost' | 'white';
    href?: string;
    isLoading?: boolean;
    children: React.ReactNode;
}

export const Button = ({
    variant = 'primary',
    className = '',
    href,
    isLoading = false,
    children,
    disabled,
    ...props
}: ButtonProps) => {
    const baseClasses = 'inline-flex items-center justify-center py-3 px-8 rounded-full font-work font-bold text-base transition-all duration-300 cursor-pointer whitespace-nowrap gap-2 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed';

    const variantClasses = {
        primary: 'bg-primary text-white hover:bg-primary-hover shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-0.5',
        dark: 'bg-[#0a0a0a] text-white hover:bg-black shadow-xl shadow-black/40 hover:shadow-black/50 hover:scale-105 border border-zinc-800',
        outline: 'bg-transparent border border-zinc-600 text-white hover:border-primary/50 hover:bg-[#0a0a0a]/5 shadow-sm hover:shadow-md',
        ghost: 'bg-transparent text-gray-200 hover:text-primary',
        white: 'bg-[#0a0a0a] text-zinc-900 hover:bg-zinc-100 shadow-md'
    };

    const classes = `${baseClasses} ${variantClasses[variant]} ${className}`;

    const content = (
        <>
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : null}
            {children}
        </>
    );

    if (href && !disabled && !isLoading) {
        return (
            <Link href={href} className={classes}>
                {content}
            </Link>
        );
    }

    return (
        <button
            className={classes}
            disabled={disabled || isLoading}
            {...props}
        >
            {content}
        </button>
    );
};
