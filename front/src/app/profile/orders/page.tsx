'use client';

import { Calendar, ChevronRight, Settings, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useBooking } from '@/context/BookingContext';

export default function OrdersPage() {
    const { bookings, clearBookings } = useBooking();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <div className="bg-[#0a0a0a] rounded-3xl p-4 sm:p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-white">Мои записи</h1>
                {bookings.length > 0 && (
                    <button 
                        onClick={clearBookings}
                        className="text-sm flex items-center gap-1 text-gray-500 hover:text-error transition-colors"
                    >
                        <Trash2 size={16} /> Очистить
                    </button>
                )}
            </div>

            {bookings.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                    <Calendar size={48} className="mx-auto mb-4 text-gray-400" />
                    <p>У вас пока нет записей на услуги</p>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {bookings.map(booking => (
                        <div
                            key={booking.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 bg-[#111111] rounded-2xl hover:bg-[#1a1a1a] transition-colors border border-zinc-800 gap-4"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-red-500/10 flex items-center justify-center text-primary border border-red-500/20">
                                    <Settings size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white mb-1">{booking.serviceName}</h3>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
                                        <span>Запись #{booking.id}</span>
                                        <span className="hidden sm:inline">•</span>
                                        <span>{booking.date}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-4 mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-800">
                                <div className="text-left sm:text-right">
                                    <div className={`font-semibold ${booking.status === 'Завершена' ? 'text-success' : 'text-warning'}`}>
                                        {booking.status}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
