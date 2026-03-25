'use client';

import React from 'react';

interface LoadingStateProps {
    count?: number;
    variant?: 'card' | 'list';
    className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
    count = 4,
    variant = 'card',
    className = ''
}) => {
    const skeletonBase = 'animate-pulse bg-zinc-800 rounded-lg';

    if (variant === 'list') {
        return (
            <div className={`flex flex-col gap-4 ${className}`}>
                {Array.from({ length: count }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 bg-[#0a0a0a] rounded-2xl">
                        <div className={`${skeletonBase} w-20 h-20 rounded-xl`} />
                        <div className="flex-1 space-y-2">
                            <div className={`${skeletonBase} h-4 w-3/4`} />
                            <div className={`${skeletonBase} h-3 w-1/2`} />
                        </div>
                        <div className={`${skeletonBase} h-6 w-24`} />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className={`grid grid-cols-4 max-xl:grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1 gap-6 ${className}`}>
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="bg-[#0a0a0a] rounded-3xl p-4 space-y-4">
                    <div className={`${skeletonBase} aspect-square rounded-2xl`} />
                    <div className="space-y-2">
                        <div className={`${skeletonBase} h-3 w-20`} />
                        <div className={`${skeletonBase} h-4 w-full`} />
                        <div className={`${skeletonBase} h-4 w-2/3`} />
                        <div className={`${skeletonBase} h-6 w-28 mt-4`} />
                        <div className={`${skeletonBase} h-12 w-full rounded-xl mt-4`} />
                    </div>
                </div>
            ))}
        </div>
    );
};

export const ProductCardSkeleton: React.FC<{ className?: string }> = ({ className }) => (
    <div className={`bg-[#0a0a0a] rounded-3xl p-4 space-y-4 ${className || ''}`}>
        <div className="animate-pulse bg-zinc-800 aspect-square rounded-2xl" />
        <div className="space-y-2">
            <div className="animate-pulse bg-zinc-800 rounded-lg h-3 w-20" />
            <div className="animate-pulse bg-zinc-800 rounded-lg h-4 w-full" />
            <div className="animate-pulse bg-zinc-800 rounded-lg h-4 w-2/3" />
            <div className="animate-pulse bg-zinc-800 rounded-lg h-6 w-28 mt-4" />
            <div className="animate-pulse bg-zinc-800 rounded-xl h-12 w-full mt-4" />
        </div>
    </div>
);
