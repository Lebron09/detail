'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
    const { login } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: Record<string, string> = {};
        if (!formData.email) newErrors.email = 'Введите email';
        if (!formData.password) newErrors.password = 'Введите пароль';

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        try {
            await login(formData);
        } catch (error) {
            console.error(error);
            setErrors({ root: 'Неверный email или пароль' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center py-20 px-4 bg-[#111111]">
            <div className="w-full max-w-md bg-[#0a0a0a] rounded-3xl p-8 shadow-card">
                <h1 className="text-3xl font-bold text-white mb-2 text-center font-sofia">Вход</h1>
                <p className="text-gray-500 text-center mb-8">
                    Нет аккаунта? <Link href="/auth/register" className="text-primary hover:underline">Зарегистрироваться</Link>
                </p>

                <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-white">Email</label>
                        <input
                            type="email"
                            className={`h-12 px-4 rounded-xl border-2 text-base outline-none transition-colors ${errors.email ? 'border-error bg-error/5' : 'border-zinc-700 focus:border-primary'}`}
                            value={formData.email}
                            onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                            placeholder="your@email.com"
                        />
                        {errors.email ? <span className="text-error text-sm">{errors.email}</span> : null}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-white">Пароль</label>
                        <input
                            type="password"
                            className={`h-12 px-4 rounded-xl border-2 text-base outline-none transition-colors ${errors.password ? 'border-error bg-error/5' : 'border-zinc-700 focus:border-primary'}`}
                            value={formData.password}
                            onChange={e => setFormData(prev => ({ ...prev, password: e.target.value }))}
                            placeholder="********"
                        />
                        {errors.password ? <span className="text-error text-sm">{errors.password}</span> : null}
                    </div>

                    {errors.root ? <div className="text-error text-sm text-center">
                            {errors.root}
                        </div> : null}

                    <button
                        type="submit"
                        className="h-14 rounded-xl bg-primary text-white font-bold text-base uppercase transition-all duration-200 hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Вход...' : 'Войти'}
                    </button>
                </form>
            </div>
        </main>
    );
}
