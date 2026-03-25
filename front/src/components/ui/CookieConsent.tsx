'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X } from 'lucide-react';
import React, { useState, useEffect } from 'react';

export const CookieConsent: React.FC = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('cookieConsent');
        if (!consent) {
            setTimeout(() => setIsVisible(true), 2000);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem('cookieConsent', 'true');
        setIsVisible(false);
    };

    const handleDecline = () => {
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible ? (
                <motion.div
                    className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-4 right-4 md:bottom-8 md:right-8 md:left-auto md:max-w-[400px] z-[300]"
                    initial={{ y: 40, opacity: 0, scale: 0.95 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 20, opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                >
                    <div className="relative overflow-hidden bg-[#0a0a0a]/80 backdrop-blur-xl border border-white/40 rounded-[1.25rem] shadow-[0_8px_32px_-12px_rgba(0,0,0,0.15)] p-4">
                        {/* Subtle background glow */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center flex-shrink-0 text-primary">
                                <Cookie size={20} strokeWidth={2.5} />
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="text-[13px] leading-tight text-gray-300 font-medium">
                                    Мы используем <span className="text-primary font-bold">cookies</span>, чтобы вам было удобнее.
                                </p>
                            </div>

                            <div className="flex items-center gap-1.5 flex-shrink-0">
                                <button
                                    onClick={handleAccept}
                                    className="h-9 px-4 bg-primary text-white text-[12px] font-bold rounded-lg transition-all hover:brightness-110 active:scale-95 shadow-sm"
                                >
                                    Ок
                                </button>
                                <button
                                    onClick={handleDecline}
                                    className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
};
