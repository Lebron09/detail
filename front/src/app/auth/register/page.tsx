'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
    const { register } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: Record<string, string> = {};
        if (!formData.name) newErrors.name = 'Введите имя';
        if (!formData.phone) newErrors.phone = 'Введите телефон';
        if (!formData.email) newErrors.email = 'Введите email';
        if (!formData.password) newErrors.password = 'Придумайте пароль';
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Пароли не совпадают';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        try {
            await register({
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                password: formData.password
            });
        } catch (error) {
            console.error(error);
            setErrors({ root: 'Ошибка регистрации' });
        } finally {
            setIsLoading(false);
        }
    };

    const inputClass = (hasError: boolean) =>
        `h-12 px-4 rounded-xl border-2 text-base outline-none transition-colors ${hasError ? 'border-error bg-error/5' : 'border-zinc-700 focus:border-primary'}`;

    return (
        <main className="min-h-screen flex items-center justify-center py-20 px-4 bg-[#111111]">
            <div className="w-full max-w-md bg-[#0a0a0a] rounded-3xl p-8 shadow-card">
                <h1 className="text-3xl font-bold text-white mb-2 text-center font-sofia">Регистрация</h1>
                <p className="text-gray-500 text-center mb-8">
                    Есть аккаунт? <Link href="/auth/login" className="text-primary hover:underline">Войти</Link>
                </p>

                <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                    {[
                        { name: 'name', label: 'Имя', type: 'text', placeholder: 'Ваше имя' },
                        { name: 'phone', label: 'Телефон', type: 'tel', placeholder: '+375 (__) ___-__-__' },
                        { name: 'email', label: 'Email', type: 'email', placeholder: 'your@email.com' },
                        { name: 'password', label: 'Пароль', type: 'password', placeholder: '********' },
                        { name: 'confirmPassword', label: 'Повторите пароль', type: 'password', placeholder: '********' },
                    ].map(field => (
                        <div key={field.name} className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-white">{field.label}</label>
                            <input
                                type={field.type}
                                className={inputClass(!!errors[field.name])}
                                value={formData[field.name as keyof typeof formData]}
                                onChange={e => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                                placeholder={field.placeholder}
                            />
                            {errors[field.name] ? <span className="text-error text-sm">{errors[field.name]}</span> : null}
                        </div>
                    ))}

                    {errors.root ? <div className="text-error text-sm text-center">
                            {errors.root}
                        </div> : null}

                    <button
                        type="submit"
                        className="h-14 rounded-xl bg-primary text-white font-bold text-base uppercase transition-all duration-200 hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
                    </button>
                </form>
            </div>
        </main>
    );
}
