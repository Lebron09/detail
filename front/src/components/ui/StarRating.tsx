import { Star } from 'lucide-react';
import React from 'react';

interface StarRatingProps {
    rating: number;
    maxRating?: number;
    size?: number;
    showValue?: boolean;
    reviewCount?: number;
}

export const StarRating: React.FC<StarRatingProps> = ({
    rating,
    maxRating = 5,
    size = 16,
    showValue = false,
    reviewCount,
}) => {
    return (
        <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
                {Array.from({ length: maxRating }).map((_, i) => (
                    <Star
                        
                        key={i}
                        size={size}
                        className={i < Math.floor(rating) ? 'text-warning' : 'text-gray-300'}
                        fill={i < Math.floor(rating) ? '#FFB800' : 'none'}
                    />
                ))}
            </div>
            {showValue ? <span className="text-sm font-semibold text-white">{rating.toFixed(1)}</span> : null}
            {reviewCount !== undefined && (
                <span className="text-sm text-gray-500">({reviewCount})</span>
            )}
        </div>
    );
};
