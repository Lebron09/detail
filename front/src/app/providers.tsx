'use client';

import { type ReactNode } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { RecommendationProvider } from '@/context/RecommendationContext';
import { BookingProvider } from '@/context/BookingContext';

export function Providers({ children }: { children: ReactNode }) {
    return (
        <AuthProvider>
            <BookingProvider>
                <RecommendationProvider>
                    {children}
                </RecommendationProvider>
            </BookingProvider>
        </AuthProvider>
    );
}
