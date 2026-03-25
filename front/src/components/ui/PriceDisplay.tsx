import React from 'react';

interface PriceDisplayProps {
    price: number;
    oldPrice?: number;
    size?: 'sm' | 'md' | 'lg';
}

export const PriceDisplay: React.FC<PriceDisplayProps> = ({ price, oldPrice, size = 'md' }) => {
    const sizeClasses = {
        sm: 'text-lg',
        md: 'text-2xl',
        lg: 'text-3xl'
    };

    return (
        <div className="flex items-center gap-3">
            {oldPrice ? <span className="text-gray-400 line-through text-base">
                    {oldPrice.toLocaleString('ru-RU')} BYN
                </span> : null}
            <span className={`font-bold text-primary font-sofia ${sizeClasses[size]}`}>
                {price.toLocaleString('ru-RU')} BYN
            </span>
        </div>
    );
};
