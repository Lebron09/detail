import { type LucideIcon, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

interface EmptyStateProps {
    icon?: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    actionHref?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    icon: Icon = ShoppingBag,
    title,
    description,
    actionLabel,
    actionHref = '/'
}) => {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
                <Icon size={40} className="text-primary" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
            <p className="text-gray-500 max-w-md mb-6">{description}</p>
            {actionLabel ? <Link
                    href={actionHref}
                    className="h-12 px-8 bg-primary text-white rounded-full font-semibold inline-flex items-center transition-all duration-200 hover:bg-primary-hover hover:-translate-y-0.5"
                >
                    {actionLabel}
                </Link> : null}
        </div>
    );
};
