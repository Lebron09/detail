'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Phone, X, MessageSquare, Send, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CONTACT_INFO } from '@/constants';
import { requestCallback } from '@/lib/api/callback';
import { useBooking } from '@/context/BookingContext';

// Formats raw digits into +375 (XX) XXX-XX-XX, allows clean deletion
function formatPhone(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    // Strip leading country code if user pasted it
    const local = digits.startsWith('375') ? digits.slice(3) : digits.startsWith('80') ? digits.slice(2) : digits.startsWith('8') ? digits.slice(1) : digits;
    const d = local.slice(0, 9); // max 9 local digits
    let result = '+375';
    if (d.length > 0) result += ` (${d.slice(0, 2)}`;
    if (d.length >= 2) result += `) ${d.slice(2, 5)}`;
    if (d.length >= 5) result += `-${d.slice(5, 7)}`;
    if (d.length >= 7) result += `-${d.slice(7, 9)}`;
    return result;
}

export const CallWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formState, setFormState] = useState<{ name: string; phone: string; productName?: string; productUrl?: string }>({ name: '', phone: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const { addBooking } = useBooking();

    // sticky bottom bar only exists on product pages /catalog/[numeric id]
    const isProductPage = /^\/catalog\/\d+/.test(pathname);

    const toggleOpen = () => setIsOpen(!isOpen);

    React.useEffect(() => {
        const handler = (e: Event) => {
            const customEvent = e as CustomEvent<{ productName?: string; productUrl?: string }>;
            if (customEvent.detail) {
                setFormState(prev => ({
                    ...prev,
                    productName: customEvent.detail.productName,
                    productUrl: customEvent.detail.productUrl
                }));
            }
            setIsModalOpen(true);
        };
        window.addEventListener('open-consultation-modal', handler);
        return () => window.removeEventListener('open-consultation-modal', handler);
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            await requestCallback(formState).catch((err) => {
                console.warn('API request callback failed, but we continue anyway', err);
            });
            
            // Add to bookings context
            addBooking({
                name: formState.name,
                phone: formState.phone,
                serviceName: formState.productName || 'Заявка на консультацию/услугу'
            });

            setIsSuccess(true);
            setTimeout(() => {
                setIsSuccess(false);
                setIsModalOpen(false);
                if (formState.productName) {
                    router.push('/profile/orders');
                }
                setFormState({ name: '', phone: '' });
            }, 2000);
        } catch (error) {
            console.error('Failed to request callback:', error);
            // Optionally show error state/toast here
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            {/* Call Widget - Separate floating button */}
            <div className={`fixed ${isProductPage ? 'bottom-32' : 'bottom-8'} md:bottom-8 right-4 md:right-8 z-[110] flex flex-col items-end gap-3`}>
                <AnimatePresence>
                    {isOpen && (
                        <>
                            <motion.button
                                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 20, scale: 0.8 }}
                                transition={{ delay: 0.1 }}
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center gap-3 bg-[#0a0a0a] text-gray-200 px-4 py-3 rounded-full shadow-lg hover:bg-[#111111] transition-colors border border-zinc-800 group"
                            >
                                <span className="font-medium text-sm">Оставить заявку</span>
                                <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                    <MessageSquare size={16} />
                                </div>
                            </motion.button>

                            {/* Cart Quick Link removed from here */}

                            <motion.a
                                href={`tel:${CONTACT_INFO.phoneRaw}`}
                                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 20, scale: 0.8 }}
                                className="flex items-center gap-3 bg-[#0a0a0a] text-gray-200 px-4 py-3 rounded-full shadow-lg hover:bg-[#111111] transition-colors border border-zinc-800 group"
                            >
                                <span className="font-medium text-sm">{CONTACT_INFO.phone}</span>
                                <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center text-success group-hover:bg-success group-hover:text-white transition-colors">
                                    <Phone size={16} />
                                </div>
                            </motion.a>
                        </>
                    )}
                </AnimatePresence>

                <motion.button
                    onClick={toggleOpen}
                    className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 relative overflow-hidden ${isOpen ? 'bg-gray-800 rotate-45' : 'bg-primary hover:scale-110'}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    animate={!isOpen ? {
                        rotate: [0, -20, 20, -20, 20, 0],
                        scale: [1, 1.1, 1, 1.1, 1],
                        transition: {
                            duration: 0.5,
                            repeat: Infinity,
                            repeatDelay: 3,
                            ease: "easeInOut"
                        }
                    } : {}}
                >
                    <div className={`absolute inset-0 bg-[#0a0a0a]/20 rounded-full animate-ping ${isOpen ? 'hidden' : 'block'}`} />
                    {isOpen ? (
                        <PlusIcon className="text-white rotate-45" />
                    ) : (
                        <Phone className="text-white relative z-10" size={24} />
                    )}
                </motion.button>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-[#0a0a0a] rounded-3xl p-6 z-50 shadow-2xl"
                        >
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X size={20} />
                            </button>

                            {isSuccess ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckIcon size={32} />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">Спасибо за запись!</h3>
                                    <p className="text-gray-500 text-sm">Мы свяжемся с вами в ближайшее время.</p>
                                </div>
                            ) : (
                                <>
                                    <div className="text-center mb-6">
                                        <div className="w-12 h-12 bg-red-500/10 text-primary rounded-full flex items-center justify-center mx-auto mb-3">
                                            <Phone size={24} />
                                        </div>
                                        <h3 className="text-xl font-bold mb-1">Бесплатная консультация</h3>
                                        <p className="text-gray-500 text-sm">Оставьте свои данные, и мы перезвоним вам</p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                        <div>
                                            <input
                                                type="text"
                                                placeholder="Ваше имя"
                                                required
                                                value={formState.name}
                                                onChange={e => setFormState({ ...formState, name: e.target.value })}
                                                className="w-full h-12 px-4 rounded-xl border border-zinc-700 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                                            />
                                        </div>
                                        <div>
                                            <input
                                                type="tel"
                                                placeholder="+375 (XX) XXX-XX-XX"
                                                required
                                                value={formState.phone}
                                                onKeyDown={e => {
                                                    if (e.key === 'Backspace') {
                                                        const val = formState.phone;
                                                        // If last char is a non-digit separator, remove the last DIGIT
                                                        if (val.length > 0 && /\D$/.test(val)) {
                                                            e.preventDefault();
                                                            const digits = val.replace(/\D/g, '');
                                                            const local = digits.startsWith('375') ? digits.slice(3) : digits;
                                                            const trimmed = local.slice(0, -1);
                                                            setFormState({ ...formState, phone: trimmed.length > 0 ? formatPhone(trimmed) : '' });
                                                        }
                                                    }
                                                }}
                                                onChange={e => {
                                                    const raw = e.target.value;
                                                    const prevDigits = formState.phone.replace(/\D/g, '');
                                                    const newDigits = raw.replace(/\D/g, '');
                                                    if (newDigits.length < prevDigits.length) {
                                                        const local = prevDigits.startsWith('375') ? prevDigits.slice(3) : prevDigits;
                                                        const trimmed = local.slice(0, -1);
                                                        setFormState({ ...formState, phone: trimmed.length > 0 ? formatPhone(trimmed) : '' });
                                                    } else {
                                                        setFormState({ ...formState, phone: formatPhone(raw) });
                                                    }
                                                }}
                                                className="w-full h-12 px-4 rounded-xl border border-zinc-700 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="h-12 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                                        >
                                            {isSubmitting ? (
                                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                <>
                                                    <Send size={18} />
                                                    Отправить
                                                </>
                                            )}
                                        </button>
                                    </form>
                                </>
                            )}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

// Helper icons
const PlusIcon = ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
);

const CheckIcon = ({ size = 24, className }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="20 6 9 17 4 12" />
    </svg>
);
