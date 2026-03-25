'use client';

import { useRouter } from 'next/navigation';
import React, { createContext, useContext, useState, useCallback, useMemo, useEffect, type ReactNode } from 'react';
import { type User, type LoginCredentials, type RegisterCredentials } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function authFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const token = localStorage.getItem('accessToken');
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

    if (res.status === 401) {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
            const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${refreshToken}` },
            });
            if (refreshRes.ok) {
                const data = await refreshRes.json() as { accessToken: string; refreshToken: string };
                localStorage.setItem('accessToken', data.accessToken);
                localStorage.setItem('refreshToken', data.refreshToken);
                headers['Authorization'] = `Bearer ${data.accessToken}`;
                return fetch(`${API_URL}${endpoint}`, { ...options, headers });
            }
        }
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/auth/login';
    }

    return res;
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    register: (credentials: RegisterCredentials) => Promise<void>;
    logout: () => void;
    updateProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem('accessToken');
            if (token) {
                try {
                    const res = await authFetch('/users/profile');
                    if (res.ok) {
                        setUser(await res.json() as User);
                    } else {
                        localStorage.removeItem('accessToken');
                        localStorage.removeItem('refreshToken');
                    }
                } catch {
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                }
            }
            setIsLoading(false);
        };

        fetchProfile();
    }, []);

    const login = useCallback(async (credentials: LoginCredentials) => {
        setIsLoading(true);
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
            });
            if (!res.ok) throw new Error(await res.text());
            const data = await res.json() as { accessToken: string; refreshToken: string };
            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);

            const profileRes = await authFetch('/users/profile');
            setUser(await profileRes.json() as User);

            router.push('/profile');
        } catch (error) {
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [router]);

    const register = useCallback(async (credentials: RegisterCredentials) => {
        setIsLoading(true);
        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
            });
            if (!res.ok) throw new Error(await res.text());
            const data = await res.json() as { accessToken: string; refreshToken: string };
            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);

            const profileRes = await authFetch('/users/profile');
            setUser(await profileRes.json() as User);

            router.push('/profile');
        } catch (error) {
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [router]);

    const logout = useCallback(() => {
        setUser(null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        router.push('/auth/login');
    }, [router]);

    const updateProfile = useCallback(async (data: Partial<User>) => {
        if (!user) return;
        setIsLoading(true);
        try {
            const res = await authFetch('/users/profile', {
                method: 'PATCH',
                body: JSON.stringify(data),
            });
            if (res.ok) {
                setUser(await res.json() as User);
            } else {
                // Endpoint may not exist yet — fall back to optimistic local update
                setUser({ ...user, ...data });
            }
        } catch {
            setUser({ ...user, ...data });
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    const value = useMemo(() => ({
        user,
        isLoading,
        login,
        register,
        logout,
        updateProfile
    }), [user, isLoading, login, register, logout, updateProfile]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
