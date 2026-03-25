'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Percent, Tag, Star, Check, X, SlidersHorizontal } from 'lucide-react';
import React, { useState } from 'react';
import MultiRangeSlider from '../ui/MultiRangeSlider';

const PRIMARY_SPECS_COUNT = 5;

interface FilterGroupProps {
    title: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
}

const FilterGroup: React.FC<FilterGroupProps> = ({ title, children, defaultOpen = true }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="border-b border-zinc-800 last:border-0 py-6">
            <button
                className="w-full flex justify-between items-center bg-transparent border-none cursor-pointer group py-1"
                onClick={() => setIsOpen(!isOpen)}
            >
                <h3 className="text-sm font-bold text-white m-0 uppercase tracking-widest transition-colors group-hover:text-primary">{title}</h3>
                <div className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                    <ChevronDown size={18} className="text-gray-500 group-hover:text-primary" />
                </div>
            </button>
            <AnimatePresence>
                {isOpen ? <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                >
                    <div className="pt-5 pb-2">
                        {children}
                    </div>
                </motion.div> : null}
            </AnimatePresence>
        </div>
    );
};

interface FilterSidebarProps {
    totalCount?: number;
    className?: string;
    onApply?: () => void;
    minPrice?: number;
    maxPrice?: number;
    selectedMinPrice?: number;
    selectedMaxPrice?: number;
    onPriceChange?: (min: number, max: number) => void;
    selectedBrand?: string;
    onBrandChange?: (brand: string) => void;
    availableBrands?: { name: string; count: number }[];
    availableSpecs?: { key: string; label: string; values: string[] }[];
    selectedSpecs?: Record<string, string[]>;
    onSpecChange?: (key: string, value: string) => void;
    isCategoryPage?: boolean;
    onSale?: boolean;
    isHit?: boolean;
    isNew?: boolean;
    onSaleChange?: (val: boolean) => void;
    onHitChange?: (val: boolean) => void;
    onNewChange?: (val: boolean) => void;
    onReset?: () => void;
}

export const FilterSidebar = ({ 
    totalCount, 
    className, 
    onApply, 
    minPrice = 0, 
    maxPrice = 10000,
    selectedMinPrice,
    selectedMaxPrice,
    onPriceChange,
    selectedBrand,
    onBrandChange,
    availableBrands,
    availableSpecs,
    selectedSpecs,
    onSpecChange,
    isCategoryPage = false,
    onSale = false,
    isHit = false,
    isNew = false,
    onSaleChange,
    onHitChange,
    onNewChange,
    onReset,
}: FilterSidebarProps) => {
    const [priceMin, setPriceMin] = useState<number>(typeof selectedMinPrice === 'number' ? selectedMinPrice : minPrice);
    const [priceMax, setPriceMax] = useState<number>(typeof selectedMaxPrice === 'number' ? selectedMaxPrice : maxPrice);
    const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
    const hasActiveExtraSpec = availableSpecs
        ? availableSpecs.slice(PRIMARY_SPECS_COUNT).some(s => (selectedSpecs?.[s.key]?.length ?? 0) > 0)
        : false;
    const [showMoreSpecs, setShowMoreSpecs] = useState(hasActiveExtraSpec);

    // Sync local state with props when they change
    React.useEffect(() => {
        setPriceMin(typeof selectedMinPrice === 'number' ? selectedMinPrice : minPrice);
        setPriceMax(typeof selectedMaxPrice === 'number' ? selectedMaxPrice : maxPrice);
    }, [selectedMinPrice, selectedMaxPrice, minPrice, maxPrice]);

    // Initial categories load
    React.useEffect(() => {
        import('@/lib/api/categories').then(({ getCategories }) => {
            getCategories().then(setCategories).catch(console.error);
        });
    }, []);

    const handlePriceChange = (min: number, max: number) => {
        setPriceMin(min);
        setPriceMax(max);
        onPriceChange?.(min, max);
    };

    const parsePrice = (val: string): number => {
        // Handle Russian locale: "4 786,99" → 4786.99
        return Number(val.replace(/\s/g, '').replace(',', '.')) || 0;
    };

    const handleMinInput = (val: string) => {
        const numVal = parsePrice(val);
        setPriceMin(numVal);
        if (numVal >= minPrice && numVal <= priceMax) {
            onPriceChange?.(numVal, priceMax);
        }
    };

    const handleMaxInput = (val: string) => {
        const numVal = parsePrice(val);
        setPriceMax(numVal);
        if (numVal <= maxPrice && numVal >= priceMin) {
            onPriceChange?.(priceMin, numVal);
        }
    };

    const defaultClasses = "bg-[#111111]/95 rounded-[24px] p-6 lg:p-8 shadow-[0_10px_40px_rgba(0,0,0,0.4)] border border-zinc-800 sticky top-28";

    return (
        <aside className={className || defaultClasses}>

            {/* Header */}
            <div className="flex items-center justify-between mb-2">
                <h2 className="font-heading font-black text-xl text-white">Фильтры</h2>
                <button 
                    onClick={onReset}
                    className="text-xs text-gray-500 hover:text-primary transition-colors font-bold uppercase tracking-wider flex items-center gap-1 group"
                >
                    <X size={14} className="group-hover:rotate-90 transition-transform" />
                    <span>Сбросить</span>
                </button>
            </div>

            {/* Offers */}
            <FilterGroup title="Предложения">
                <div className="flex flex-col gap-3">
                    <Checkbox label="Товары со скидкой" icon={<Percent size={14} />} color="bg-error" checked={onSale} onChange={() => onSaleChange?.(!onSale)} />
                    <Checkbox label="Хиты продаж" icon={<Star size={14} />} color="bg-warning" checked={isHit} onChange={() => onHitChange?.(!isHit)} />
                    <Checkbox label="Новинки" icon={<Tag size={14} />} color="bg-success" checked={isNew} onChange={() => onNewChange?.(!isNew)} />
                </div>
            </FilterGroup>

            {/* Price */}
            <FilterGroup title="Цена (BYN)">
                <div className="mb-4 px-1 pt-2">
                    <MultiRangeSlider
                        min={minPrice}
                        max={maxPrice}
                        step={1}
                        minVal={priceMin}
                        maxVal={priceMax}
                        onChange={({ min, max }) => handlePriceChange(min, max)}
                    />
                </div>
                <div className="flex items-center gap-3">
                    <PriceInput label="От" value={priceMin} onChange={handleMinInput} />
                    <PriceInput label="До" value={priceMax} onChange={handleMaxInput} />
                </div>
            </FilterGroup>

            {/* Categories - Only show if NOT on a specific category page */}
            {!isCategoryPage && categories.length > 0 && (
                <FilterGroup title="Категории">
                    <div className="flex flex-col gap-3">
                        {categories.map((cat) => (
                            <Checkbox key={cat.id} label={cat.name} />
                        ))}
                    </div>
                </FilterGroup>
            )}

            {/* Dynamic Specs — primary (always visible, open) */}
            {availableSpecs?.slice(0, PRIMARY_SPECS_COUNT).map(spec => (
                <FilterGroup key={spec.key} title={spec.label} defaultOpen={true}>
                    <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                        {spec.values.map(value => (
                            <Checkbox
                                key={value}
                                label={value}
                                checked={selectedSpecs?.[spec.key]?.includes(value) ?? false}
                                onChange={() => onSpecChange?.(spec.key, value)}
                            />
                        ))}
                    </div>
                </FilterGroup>
            ))}

            {/* Extra specs — hidden behind "show more" */}
            {availableSpecs && availableSpecs.length > PRIMARY_SPECS_COUNT && (
                <>
                    <AnimatePresence>
                        {showMoreSpecs && (
                            <motion.div
                                key="extra-specs"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                            >
                                {availableSpecs.slice(PRIMARY_SPECS_COUNT).map(spec => (
                                    <FilterGroup
                                        key={spec.key}
                                        title={spec.label}
                                        defaultOpen={(selectedSpecs?.[spec.key]?.length ?? 0) > 0}
                                    >
                                        <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                                            {spec.values.map(value => (
                                                <Checkbox
                                                    key={value}
                                                    label={value}
                                                    checked={selectedSpecs?.[spec.key]?.includes(value) ?? false}
                                                    onChange={() => onSpecChange?.(spec.key, value)}
                                                />
                                            ))}
                                        </div>
                                    </FilterGroup>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <button
                        onClick={() => setShowMoreSpecs(v => !v)}
                        className="w-full flex items-center justify-center gap-2 py-3 mt-1 mb-2 rounded-xl border border-dashed border-zinc-700 text-xs font-bold text-gray-500 uppercase tracking-wider hover:border-primary hover:text-primary transition-all duration-200 group"
                    >
                        <SlidersHorizontal size={14} className="group-hover:text-primary transition-colors" />
                        {showMoreSpecs
                            ? 'Свернуть фильтры'
                            : `Ещё ${availableSpecs.length - PRIMARY_SPECS_COUNT} ${getSpecWord(availableSpecs.length - PRIMARY_SPECS_COUNT)}`
                        }
                        <ChevronDown
                            size={14}
                            className={`transition-transform duration-300 group-hover:text-primary ${showMoreSpecs ? 'rotate-180' : ''}`}
                        />
                    </button>
                </>
            )}

            <button
                className="w-full h-14 mt-4 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover hover:shadow-[0_10px_24px_rgba(225,29,72,0.35)] hover:-translate-y-0.5 transition-all duration-300 transform"
                onClick={onApply}
            >
                Показать {totalCount !== undefined ? totalCount : '...'} товаров
            </button>
        </aside>
    );
};


function getSpecWord(n: number): string {
    if (n % 100 >= 11 && n % 100 <= 19) return 'фильтров';
    const r = n % 10;
    if (r === 1) return 'фильтр';
    if (r >= 2 && r <= 4) return 'фильтра';
    return 'фильтров';
}

const Checkbox = ({ label, icon, color, count, checked, onChange }: { label: string; icon?: React.ReactNode; color?: string; count?: number; checked?: boolean; onChange?: () => void }) => (
    <label className="flex items-center justify-between cursor-pointer group select-none py-1.5">
        <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-5 h-5 flex-shrink-0">
                <input type="checkbox" className="peer sr-only" checked={checked ?? false} onChange={onChange ?? (() => {})} />

                {/* Checkbox Box */}
                <div className="absolute inset-0 rounded-md border-2 border-zinc-600 bg-[#0a0a0a] group-hover:border-primary peer-checked:border-primary peer-checked:bg-primary transition-all duration-200" />

                {/* Check Icon */}
                <Check
                    size={12}
                    className="relative z-10 text-white opacity-0 transform scale-50 peer-checked:opacity-100 peer-checked:scale-100 transition-all duration-200 stroke-[3px]"
                />
            </div>

            <div className="flex items-center gap-2">
                {icon ? <div className={`w-6 h-6 rounded-md flex items-center justify-center text-white shadow-sm flex-shrink-0 ${color || 'bg-zinc-600'}`}>
                    {icon}
                </div> : null}
                <span className="text-sm text-gray-300 font-medium group-hover:text-primary transition-colors duration-200 leading-tight">{label}</span>
            </div>
        </div>
        {count !== undefined && (
            <span className="text-[10px] text-gray-400 font-bold bg-[#1a1a1a] px-2 py-1 rounded-md group-hover:bg-primary/15 group-hover:text-primary transition-colors">
                {count}
            </span>
        )}
    </label>
);

const PriceInput = ({ label, value, onChange }: { label: string, value: number, onChange: (val: string) => void }) => (
    <div className="flex-1 bg-[#0a0a0a] rounded-xl px-3 py-2 border border-zinc-800 focus-within:border-primary/50 focus-within:bg-black/40 focus-within:shadow-sm transition-all group">
        <span className="text-[10px] text-gray-500 block mb-0.5 font-bold uppercase tracking-wider group-focus-within:text-primary transition-colors">{label}</span>
        <input
            type="text"
            defaultValue={value ? value.toLocaleString('ru-RU') : ''}
            key={value}
            onBlur={(e) => onChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') onChange((e.target as HTMLInputElement).value); }}
            className="w-full bg-transparent border-none outline-none text-sm font-bold text-white p-0 placeholder:text-gray-600"
        />
    </div>
);
