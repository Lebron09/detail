'use client';

import React, { useState, useEffect } from 'react';

export const ScrollProgressBar: React.FC = () => {
    const [progress, setProgress] = useState(0);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const handleScroll = () => {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPosition = window.scrollY;
            setProgress((scrollPosition / totalHeight) * 100);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (!mounted) return null;

    return (
        <div className="fixed top-0 left-0 right-0 h-1 z-[9999]">
            <div
                className="h-full bg-primary transition-[width] duration-100"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
};
