'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Booking {
    id: string;
    date: string;
    status: 'В обработке' | 'Подтверждена' | 'Завершена' | 'Отменена';
    serviceName: string;
    name: string;
    phone: string;
    createdAt: number;
}

interface BookingContextType {
    bookings: Booking[];
    addBooking: (booking: Omit<Booking, 'id' | 'date' | 'createdAt' | 'status'>) => void;
    clearBookings: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider = ({ children }: { children: ReactNode }) => {
    const [bookings, setBookings] = useState<Booking[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem('perfectlook_bookings');
        if (saved) {
            try {
                setBookings(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to parse bookings', e);
            }
        }
    }, []);

    const addBooking = (bookingData: Omit<Booking, 'id' | 'date' | 'createdAt' | 'status'>) => {
        const newBooking: Booking = {
            ...bookingData,
            id: Math.random().toString(36).substr(2, 9),
            status: 'В обработке',
            date: new Date().toLocaleDateString('ru-RU'),
            createdAt: Date.now(),
        };

        setBookings(prev => {
            const updated = [newBooking, ...prev];
            localStorage.setItem('perfectlook_bookings', JSON.stringify(updated));
            return updated;
        });
    };

    const clearBookings = () => {
        setBookings([]);
        localStorage.removeItem('perfectlook_bookings');
    };

    return (
        <BookingContext.Provider value={{ bookings, addBooking, clearBookings }}>
            {children}
        </BookingContext.Provider>
    );
};

export const useBooking = () => {
    const context = useContext(BookingContext);
    if (context === undefined) {
        throw new Error('useBooking must be used within BookingProvider');
    }
    return context;
};
