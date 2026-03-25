'use client';

import { useState, useCallback, useSyncExternalStore } from 'react';
import { logger } from '@/lib/logger';


export function useLocalStorage<T>(
    key: string,
    initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
    
    const [internalValue, setInternalValue] = useState<T>(initialValue);

    
    const getSnapshot = useCallback(() => {
        if (typeof window === 'undefined') return null;
        try {
            const item = localStorage.getItem(key);
            return item;
        } catch {
            return null;
        }
    }, [key]);

    
    const getServerSnapshot = useCallback(() => null, []);

    
    const subscribe = useCallback((callback: () => void) => {
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === key) {
                callback();
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [key]);

    const storedString = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    
    const storedValue = storedString !== null
        ? (() => {
            try {
                return JSON.parse(storedString) as T;
            } catch {
                return initialValue;
            }
        })()
        : initialValue;

    
    const setValue = useCallback(
        (value: T | ((prev: T) => T)) => {
            try {
                const valueToStore = value instanceof Function ? value(storedValue) : value;
                setInternalValue(valueToStore);

                if (typeof window !== 'undefined') {
                    window.localStorage.setItem(key, JSON.stringify(valueToStore));
                    
                    window.dispatchEvent(new StorageEvent('storage', { key }));
                }
            } catch (error) {
                logger.warn(`Error setting localStorage key "${key}":`, { error });
            }
        },
        [key, storedValue]
    );

    
    return [storedString !== null ? storedValue : internalValue, setValue];
}
