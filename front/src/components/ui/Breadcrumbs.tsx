'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface BreadcrumbsProps {
    items: BreadcrumbItem[];
    showHome?: boolean;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, showHome = true }) => {
    const allItems = showHome
        ? [{ label: 'Главная', href: '/' }, ...items]
        : items;

    return (
        <nav className="flex items-center text-[12px] sm:text-[13px] font-medium tracking-[-0.01em] overflow-x-auto whitespace-nowrap scrollbar-hide py-2 sm:py-3 -mb-1" aria-label="Breadcrumb">
            {allItems.map((item, index) => {
                const isLast = index === allItems.length - 1;

                return (
                    <div key={`${item.label}-${index}`} className="flex items-center shrink-0">
                        {item.href && !isLast ? (
                            <Link href={item.href} className="text-gray-500 hover:text-primary transition-colors truncate max-w-[140px] sm:max-w-none">
                                {item.label}
                            </Link>
                        ) : (
                            <span className={`truncate max-w-[180px] sm:max-w-none ${isLast ? 'text-white font-semibold' : 'text-gray-500'}`}>
                                {item.label}
                            </span>
                        )}

                        {!isLast && (
                            <ChevronRight size={11} strokeWidth={2.5} className="text-gray-600 mx-2 sm:mx-2.5 shrink-0 opacity-90" />
                        )}
                    </div>
                );
            })}
        </nav>
    );
};
