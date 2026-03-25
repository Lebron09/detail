'use client';

import React, { useMemo } from 'react';
import { Product } from '@/types';
import { cn } from '../../lib/utils';
import { motion } from 'framer-motion';

interface ProductVariantsProps {
    product: Product;
    // Callback to handle seamless variant switching
    onVariantSelect?: (variant: Product) => void;
}

// Helper to sort variant values naturally (e.g. 128 GB < 1 TB)
const sortVariantValues = (key: string, values: string[]) => {
    const lowerKey = key.toLowerCase();
    if (lowerKey === 'storage' || lowerKey === 'memory' || lowerKey === 'ram' || lowerKey.includes('память') || lowerKey.includes('объем')) {
        return values.sort((a, b) => {
            const getBytes = (s: string) => {
                const num = parseFloat(s.replace(',', '.'));
                if (s.includes('ТБ') || s.includes('TB')) return num * 1024;
                if (s.includes('МБ') || s.includes('MB')) return num / 1024;
                return num;
            };
            return getBytes(a) - getBytes(b);
        });
    }
    return values.sort(); // Default alphabetical
};

export const ProductVariants: React.FC<ProductVariantsProps> = ({ product, onVariantSelect }) => {
    const [showAll, setShowAll] = React.useState(false);
    const VISIBLE_COUNT = 3;

    // Combine current product and its variants into one list
    const allVariants = useMemo(() => {
        const variants = product.variants || [];
        // Important: we don't want to duplicate the current product if it's already in the variants array
        // (sometimes the backend includes the parent or current item in `variants`, sometimes not).
        // Let's ensure uniqueness by ID.
        const all = [product, ...variants];
        const unique = Array.from(new Map(all.map(item => [item.id, item])).values());
        return unique;
    }, [product]);

    // If no variants, don't render anything
    if (allVariants.length <= 1) return null;

    // Determine which attributes actually vary
    const activeAttributes = useMemo(() => {
        const allKeys = new Set<string>();
        allVariants.forEach(v => {
            if (v.specs) {
                Object.keys(v.specs).forEach(k => allKeys.add(k));
            }
        });

        // Filter keys where values differ across the variants
        const varyingKeys = Array.from(allKeys).filter(key => {
            const lowerKey = key.toLowerCase();
            // Ignore some keys that often differ slightly but aren't good variant selectors
            const ignoreKeys = [
                'вес', 'weight', 'размеры', 'dimensions', 'артикул', 'productcode',
                'ширина', 'width', 'высота', 'height', 'глубина', 'depth',
                'толщина', 'thickness', 'толщина панели', 'panel thickness',
                'крепление vesa', 'vesa', 'vesa wall mount',
                'usb', 'bluetooth', 'hdmi', 'wifi', 'wi-fi', 'smart tv',
                'вес (без подставки)', 'вес (с подставкой)',
                'weight (without stand)', 'weight (with stand)'
            ];

            // Check for exact match or if the key contains ignored words (be careful with short words)
            if (ignoreKeys.some(k => lowerKey === k || (k.length > 3 && lowerKey.includes(k)))) return false;

            const values = new Set(allVariants.map(p => {
                const val = p.specs?.[key];
                return val ? String(val).trim() : null;
            }).filter(Boolean));
            return values.size > 1;
        });

        // Prioritize keys based on category or general importance
        const priorityKeys = [
            'diagonal', 'диагональ', 'диагональ экрана', // Top priority for TVs
            'storage', 'memory', 'встроенная память', 'память', // Phones/Laptops
            'ram', 'озу', 'оперативная память',
            'color', 'цвет', 'цвет корпуса'
        ];

        varyingKeys.sort((a, b) => {
            const aLower = a.toLowerCase();
            const bLower = b.toLowerCase();

            const getPriority = (k: string) => {
                const index = priorityKeys.findIndex(pk => k === pk || k.includes(pk));
                return index === -1 ? 999 : index;
            };

            const aPriority = getPriority(aLower);
            const bPriority = getPriority(bLower);

            if (aPriority !== bPriority) {
                return aPriority - bPriority;
            }

            return a.localeCompare(b);
        });

        return varyingKeys.map(key => {
            const lowerKey = key.toLowerCase();
            let label = key;
            if (lowerKey === 'color' || lowerKey === 'цвет' || lowerKey === 'цвет корпуса') label = 'Цвет';
            else if (lowerKey === 'storage' || lowerKey === 'встроенная память' || lowerKey === 'объем встроенной памяти') label = 'Память';
            else if (lowerKey === 'memory' || lowerKey === 'ram' || lowerKey === 'оперативная память' || lowerKey === 'объем оперативной памяти') label = 'ОЗУ';
            else if (lowerKey === 'brand' || lowerKey === 'производитель' || lowerKey === 'бренд') label = 'Бренд';

            return { key, label };
        });
    }, [allVariants]);

    if (activeAttributes.length === 0) return null;

    const handleSelect = (key: string, value: string) => {
        // Find the best matching product
        // 1. Try to find product with NEW value for THIS key AND SAME values for OTHER active keys
        // 2. If not found, just find ANY product with NEW value for THIS key

        const currentSpecs = { ...product.specs };

        // Target specs we want
        const targetSpecs = {
            ...currentSpecs,
            [key]: value
        };

        // Try exact match on all active attributes
        let bestMatch = allVariants.find(p => {
            return activeAttributes.every(attr => {
                const targetValue = attr.key === key ? value : currentSpecs[attr.key];
                return p.specs[attr.key] === targetValue;
            });
        });

        // Fallback: just match the changed attribute
        if (!bestMatch) {
            bestMatch = allVariants.find(p => p.specs[key] === value);
        }

        if (bestMatch && bestMatch.id !== product.id) {
            if (onVariantSelect) {
                const newVariant = {
                    ...bestMatch,
                    variants: allVariants.filter(v => v.id !== bestMatch.id),
                };
                onVariantSelect(newVariant);
            } else {
                window.location.href = `/catalog/${bestMatch.id}`;
            }
        }
    };

    const visibleAttributes = showAll ? activeAttributes : activeAttributes.slice(0, VISIBLE_COUNT);

    return (
        <div className="flex flex-col gap-6 mb-8 border-t border-zinc-800 pt-6">
            {visibleAttributes.map(({ key, label }) => {
                // Get unique values for this attribute and sort them
                const rawValues = Array.from(new Set(allVariants.map(p => p.specs[key]).filter(Boolean))) as string[];
                const values = sortVariantValues(key, rawValues);
                const currentValue = product.specs[key] as string;

                return (
                    <div key={key} className="flex flex-col gap-3">
                        <span className="text-sm font-medium text-gray-500">
                            {label}: <span className="text-white font-bold">{currentValue}</span>
                        </span>
                        <div className="flex flex-wrap gap-2.5">
                            {values.map((value) => {
                                const isSelected = value === currentValue;

                                return (
                                    <button
                                        key={value}
                                        onClick={() => handleSelect(key, value)}
                                        className={cn(
                                            "relative px-5 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-300 border-2",
                                            isSelected
                                                ? "border-gray-900 bg-gray-900 text-white shadow-[0_4px_12px_-2px_rgba(0,0,0,0.2)]"
                                                : "border-zinc-700 bg-[#0a0a0a] text-gray-600 hover:border-gray-300 hover:bg-[#111111] active:scale-95"
                                        )}
                                    >
                                        {value}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}

            {activeAttributes.length > VISIBLE_COUNT && (
                <button
                    onClick={() => setShowAll(!showAll)}
                    className="text-primary font-medium text-sm hover:underline self-start transition-colors"
                >
                    {showAll ? 'Скрыть параметры' : `Показать все параметры (${activeAttributes.length})`}
                </button>
            )}
        </div>
    );
};
