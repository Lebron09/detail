'use client';

import { motion } from 'framer-motion';
import { User, Package, Heart, Settings, LogOut, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { useAuth } from '@/context/AuthContext';

const navItems = [
    { href: '/profile', icon: User, label: 'Личные данные' },
    { href: '/profile/orders', icon: Package, label: 'Мои заказы' },
    { href: '/profile/settings', icon: Settings, label: 'Настройки' },
];

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    return (
        <main className="min-h-screen pt-4 md:pt-8 pb-20 bg-black">
            <div className="container px-4 sm:px-6 lg:px-8">
                <div className="flex gap-8 lg:gap-12 max-lg:flex-col">
                    {}
                    <aside className="w-full lg:w-[320px] flex-shrink-0">
                        <div className="bg-[#0a0a0a] rounded-[32px] p-8 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)] border border-zinc-800 sticky top-32">
                            {}
                            <div className="flex flex-col items-center text-center mb-8 pb-8 border-b border-zinc-800">
                                <div className="relative w-24 h-24 mb-4">
                                    <div className="absolute inset-0 bg-gradient-to-tr from-primary to-orange-400 rounded-full animate-spin-slow opacity-20 blur-xl" />
                                    <div className="relative w-full h-full rounded-full bg-[#0a0a0a] border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                                        {user?.avatar ? (
                                            <div className="w-full h-full bg-red-500/20 flex items-center justify-center text-primary font-bold text-xl">
                                                {user.name[0]}
                                            </div>
                                        ) : (
                                            <User size={40} className="text-gray-300" />
                                        )}
                                    </div>
                                    <div className="absolute bottom-0 right-0 w-6 h-6 bg-success rounded-full border-4 border-white shadow-sm" />
                                </div>
                                <h2 className="text-xl font-bold font-heading text-white mb-1">{user?.name || 'Гость'}</h2>
                                <span className="text-sm text-gray-400 font-medium">{user?.email || 'email@example.com'}</span>
                            </div>

                            {}
                            <nav className="flex flex-col gap-2">
                                {navItems.map(item => {
                                    const isActive = pathname === item.href;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`relative group flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-300 overflow-hidden ${isActive
                                                ? 'bg-black text-white shadow-lg shadow-black/20'
                                                : 'text-gray-500 hover:bg-[#111111] hover:text-white'
                                                }`}
                                        >
                                            <div className="flex items-center gap-4 relative z-10">
                                                <item.icon size={20} className={isActive ? 'text-primary' : 'text-gray-400 group-hover:text-primary transition-colors'} />
                                                <span className="font-bold text-sm tracking-wide">{item.label}</span>
                                            </div>
                                            {isActive ? <ChevronRight size={16} className="text-gray-500" /> : null}
                                            {!isActive && (
                                                <ChevronRight size={16} className="text-gray-300 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                            )}
                                        </Link>
                                    );
                                })}
                            </nav>

                            {}
                            <div className="mt-8 pt-8 border-t border-zinc-800">
                                <button
                                    onClick={logout}
                                    className="w-full flex items-center justify-center gap-3 h-14 rounded-2xl border-2 border-zinc-800 text-gray-500 font-bold hover:border-error/20 hover:bg-error/5 hover:text-error transition-all group"
                                    title="Выйти из аккаунта"
                                >
                                    <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                                    Выйти
                                </button>
                            </div>
                        </div>
                    </aside>

                    {}
                    <div className="flex-1 min-h-[500px]">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            {children}
                        </motion.div>
                    </div>
                </div>
            </div>
        </main>
    );
}
