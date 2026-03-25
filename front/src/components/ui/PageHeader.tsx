import { type LucideIcon } from 'lucide-react';
import React from 'react';

interface PageHeaderProps {
    icon: LucideIcon;
    title: string;
    count?: number;
    countLabel?: string;
    actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
    icon: Icon,
    title,
    count,
    countLabel = 'товаров',
    actions,
}) => {
    return (
        <div className="flex items-center justify-between mb-8 max-md:flex-col max-md:items-start max-md:gap-4">
            <div className="flex items-center gap-3">
                <h1 className="text-3xl max-md:text-2xl font-extrabold text-white font-sofia uppercase flex items-center gap-3">
                    <Icon className="text-primary" size={36} />
                    {title}
                </h1>
                {count !== undefined && (
                    <span className="text-gray-500 text-base font-normal">
                        {count} {countLabel}
                    </span>
                )}
            </div>
            {actions ? <div className="flex gap-3">{actions}</div> : null}
        </div>
    );
};
