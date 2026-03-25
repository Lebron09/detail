'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Download } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface CatalogDownloadModalProps {
    isOpen: boolean;
    onClose: () => void;
    catalogTitle: string;
}

export const CatalogDownloadModal = ({ isOpen, onClose, catalogTitle }: CatalogDownloadModalProps) => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Here we'd typically send to API
        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            setName('');
            setPhone('');
            onClose();
        }, 3000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200]"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-[#111111] border border-zinc-700 rounded-3xl p-6 md:p-8 z-[210] shadow-2xl shadow-black/60"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-[#0a0a0a]/10 rounded-full transition-colors"
                        >
                            <X size={20} />
                        </button>

                        {!submitted ? (
                            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                <div className="text-center mb-2">
                                    <div className="w-12 h-12 bg-red-500/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Download size={24} />
                                    </div>
                                    <h3 className="text-xl font-bold font-heading mb-2 text-white">Скачать каталог</h3>
                                    <p className="text-sm text-gray-400 leading-tight">{catalogTitle}</p>
                                </div>

                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 mb-1">Имя</label>
                                        <input
                                            type="text"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-zinc-600 bg-[#0a0a0a] text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            placeholder="Введите ваше имя"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-400 mb-1">Телефон</label>
                                        <input
                                            type="tel"
                                            required
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-zinc-600 bg-[#0a0a0a] text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                            placeholder="+375 (XX) XXX-XX-XX"
                                        />
                                    </div>
                                </div>

                                <Button type="submit" className="w-full h-12 mt-2 font-bold rounded-xl text-md">
                                    Получить каталог
                                </Button>
                                <p className="text-[10px] text-gray-500 text-center mt-2 leading-tight">
                                    Оставляя заявку, вы соглашаетесь с условиями обработки персональных данных
                                </p>
                            </form>
                        ) : (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-emerald-950/60 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 ring-1 ring-emerald-500/30">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold font-heading mb-2 text-white">Спасибо!</h3>
                                <p className="text-gray-400 text-sm">Мы отправим каталог в ближайшее время на указанный номер.</p>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
