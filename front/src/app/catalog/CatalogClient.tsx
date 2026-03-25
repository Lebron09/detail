'use client';

import { Search, SlidersHorizontal, Tag, X, Loader2, ChevronDown } from 'lucide-react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useSearchParams, useRouter, useParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import React, { useState, useEffect, Suspense, useRef } from 'react';
import { SearchBar } from '@/components/ui/SearchBar';
import { FilterSidebar } from '@/components/catalog/FilterSidebar';
import { ProductCard } from '@/components/catalog/ProductCard';
import { SaleTimer } from '@/components/ui/SaleTimer';
import { Select } from '@/components/ui/Select';
import { getProducts, getProductFilters, type FilterResponse } from '@/lib/api/products';
import { getCategories, type Category } from '@/lib/api/categories';
import { type Product } from '@/types';
import { FeaturedProducts } from '@/components/home/FeaturedProducts';
import { JsonLd } from '@/components/seo/JsonLd';
import { applyCategoryFilters } from '@/lib/categoryFilters';

const QuickViewModal = dynamic(() => import('@/components/catalog/QuickViewModal').then(mod => mod.QuickViewModal), {
    ssr: false,
    loading: () => null
});

export const categoryMapping: Record<string, string> = {
    'tv': 'Телевизоры',
    'laptop': 'Ноутбуки',
    'laptops': 'Ноутбуки',
    'phone': 'Смартфоны',
    'phones': 'Смартфоны',
    'smartphones': 'Смартфоны',
    'appliance': 'Бытовая техника',
    'appliances': 'Бытовая техника',
    'audio': 'Аудиотехника',
    'smart-home': 'Умный дом',
    'gaming': 'Гейминг',
    'tablets': 'Планшеты',
    'refrigerators': 'Холодильники',
    'washing-machines': 'Стиральные машины',
    'vacuum-cleaners': 'Пылесосы',
    'kitchen': 'Кухонная техника',
    'climate': 'Климатическая техника',
    'monitors': 'Мониторы',
    'computers': 'Компьютеры',
    'watches': 'Часы',
    'photo': 'Фото и видео',
    'kofemashiny': 'Кофемашины',
    'coffee-machines': 'Кофемашины',
    'robotcleaner': 'Роботы-пылесосы',
    'motoblocks': 'Мотоблоки и культиваторы',
    'minitractors': 'Минитракторы',
    'air-fryers': 'Аэрогрили и аэрофритюрницы',
    'electric-transport': 'Электротранспорт'
};

export const brandCategories: Record<string, string> = {
    'apple': 'Apple',
    'samsung': 'Samsung',
    'dyson': 'Dyson',
    'xiaomi': 'Xiaomi',
    'sony': 'Sony',
    'lg': 'LG',
    'lenovo': 'Lenovo'
};

export interface BannerConfig {
    title: string;
    subtitle: string;
    tag: string;
    endDate: string;
    backgroundGradient: string;
    shadowColor: string;
    isVisible: boolean;
}

export interface CatalogClientProps {
    initialCategories?: Category[];
    initialBannerConfig?: BannerConfig;
    initialProducts?: Product[];
    initialTotal?: number;
    initialFilters?: FilterResponse;
    prefetchedSlug?: string;
}

const DEFAULT_BANNER_CONFIG: BannerConfig = {
    title: 'Скидки до 30%',
    subtitle: 'На топовые позиции электроники и техники для дома',
    tag: 'Зимняя распродажа',
    endDate: '2026-03-01',
    backgroundGradient: 'from-violet-600 to-indigo-600',
    shadowColor: 'shadow-indigo-500/20',
    isVisible: true,
};

function CatalogContent({
    initialCategories,
    initialBannerConfig,
    initialProducts,
    initialTotal,
    initialFilters,
    prefetchedSlug,
}: CatalogClientProps) {
    const searchParams = useSearchParams();
    const params = useParams();
    const pathname = usePathname();
    const router = useRouter();

    const rawSlug = params?.slug ? (Array.isArray(params.slug) ? params.slug[0] : params.slug) : undefined;
    const categoryslug = rawSlug || undefined;
    const brandSlug = params?.slug && Array.isArray(params.slug) && params.slug.length > 1 ? params.slug[1] : undefined;

    const initialQuery = searchParams.get('q') || searchParams.get('search') || '';
    const initialSort = searchParams.get('sort') || 'popular';

    // Filter state — initialized from server-provided filters when available
    const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({
        min: initialFilters?.minPrice ?? 0,
        max: initialFilters?.maxPrice ?? 10000,
    });
    const [availableBrands, setAvailableBrands] = useState<{ name: string; count: number }[]>(
        initialFilters?.brands ?? []
    );
    const [availableSpecs, setAvailableSpecs] = useState<{ key: string; label: string; values: string[] }[]>(
        applyCategoryFilters(prefetchedSlug, initialFilters?.specs ?? [])
    );
    const [categories, setCategories] = useState<Category[]>(initialCategories ?? []);

    const currentBrand = brandSlug
        ? (brandSlug.charAt(0).toUpperCase() + brandSlug.slice(1))
        : (searchParams.get('brand') || 'Все');

    const currentMinPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
    const currentMaxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;

    const currentSpecs: Record<string, string[]> = {};
    searchParams.forEach((value, key) => {
        if (key.startsWith('specs[') && key.endsWith(']')) {
            const specKey = key.slice(6, -1);
            // Use | as delimiter to avoid splitting spec values that naturally contain commas (e.g. "Литиевая, съёмная")
            currentSpecs[specKey] = value.split('|').filter(Boolean);
        }
    });
    const specsKey = searchParams.toString().split('&').filter(p => p.startsWith('specs')).sort().join('&');

    const currentOnSale = searchParams.get('onSale') === 'true';
    const currentIsHit = searchParams.get('isHit') === 'true';
    const currentIsNew = searchParams.get('isNew') === 'true';

    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
    const [sortBy, setSortBy] = useState(initialSort);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState(initialQuery);

    // Product state — initialized from server-provided data when available
    const [products, setProducts] = useState<Product[]>(initialProducts ?? []);
    const [isLoading, setIsLoading] = useState(initialProducts === undefined);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [totalProducts, setTotalProducts] = useState(initialTotal ?? 0);
    const [page, setPage] = useState(1);
    const limit = 12;

    const [bannerConfig, setBannerConfig] = useState<BannerConfig>(
        initialBannerConfig ?? DEFAULT_BANNER_CONFIG
    );

    // Skip initial useEffect runs when server already provided data for this slug
    const hasServerProducts = initialProducts !== undefined && prefetchedSlug === categoryslug;
    const hasServerFilters = initialFilters !== undefined && prefetchedSlug === categoryslug;
    const skipInitialProductFetch = useRef(hasServerProducts);
    const skipInitialFilterFetch = useRef(hasServerFilters);

    // Fetch categories only if not provided by server
    useEffect(() => {
        if (initialCategories?.length) return;
        getCategories().then(setCategories);
    }, []);

    // Fetch filters — skip on initial mount when server already provided them
    useEffect(() => {
        if (skipInitialFilterFetch.current) {
            skipInitialFilterFetch.current = false;
            return;
        }
        const fetchFilters = async () => {
            const filters = await getProductFilters(categoryslug);
            if (filters) {
                setPriceRange({ min: filters.minPrice, max: filters.maxPrice });
                setAvailableBrands(filters.brands);
                setAvailableSpecs(applyCategoryFilters(categoryslug, filters.specs));
            }
        };
        fetchFilters();
    }, [categoryslug]);

    // Reset page when category changes
    useEffect(() => {
        setPage(1);
    }, [categoryslug]);

    // Fetch products — skip on initial mount when server already provided them
    useEffect(() => {
        if (!categoryslug && !searchQuery && (!currentBrand || currentBrand === 'Все') && !currentMinPrice && !currentMaxPrice && Object.keys(currentSpecs).length === 0 && !currentOnSale && !currentIsHit && !currentIsNew) {
            return;
        }

        if (skipInitialProductFetch.current) {
            skipInitialProductFetch.current = false;
            return;
        }

        const fetchProducts = async () => {
            if (page === 1) {
                setIsLoading(true);
            } else {
                setIsLoadingMore(true);
            }

            try {
                let sortField = 'popularity';
                let sortOrder: 'asc' | 'desc' = 'desc';

                switch (sortBy) {
                    case 'price_asc': sortField = 'price'; sortOrder = 'asc'; break;
                    case 'price_desc': sortField = 'price'; sortOrder = 'desc'; break;
                    case 'rating': sortField = 'rating'; sortOrder = 'desc'; break;
                    case 'new': sortField = 'newest'; sortOrder = 'desc'; break;
                    case 'popular': default: sortField = 'popularity'; sortOrder = 'desc';
                }

                const response = await getProducts({
                    limit,
                    page,
                    category: categoryslug,
                    search: searchQuery,
                    brand: currentBrand !== 'Все' ? currentBrand : undefined,
                    minPrice: currentMinPrice,
                    maxPrice: currentMaxPrice,
                    sortBy: sortField as any,
                    sortOrder,
                    specs: currentSpecs,
                    onSale: currentOnSale || undefined,
                    isHit: currentIsHit || undefined,
                    isNew: currentIsNew || undefined,
                });

                if (page === 1) {
                    setProducts(response.data);
                } else {
                    setProducts(prev => [...prev, ...response.data]);
                }
                setTotalProducts(response.total);
            } catch (error) {
                console.error('Failed to fetch products', error);
            } finally {
                setIsLoading(false);
                setIsLoadingMore(false);
            }
        };

        fetchProducts();
    }, [categoryslug, searchQuery, currentBrand, sortBy, page, currentMinPrice, currentMaxPrice, specsKey, currentOnSale, currentIsHit, currentIsNew]);

    useEffect(() => {
        setSearchQuery(searchParams.get('q') || searchParams.get('search') || '');
    }, [searchParams]);

    const updateUrl = (newParams: Record<string, any>) => {
        const params = new URLSearchParams(searchParams.toString());

        Object.entries(newParams).forEach(([key, value]) => {
            if (value === undefined || value === null || value === '') {
                params.delete(key);
            } else if (key === 'specs') {
                Array.from(params.keys()).forEach(k => {
                    if (k.startsWith('specs[')) params.delete(k);
                });
                Object.entries(value as Record<string, string>).forEach(([k, v]) => {
                    if (v) params.set(`specs[${k}]`, v);
                });
            } else {
                params.set(key, String(value));
            }
        });

        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchQuery(value);
        setPage(1);
    };

    const handleSortChange = (value: string) => {
        setSortBy(value);
        setPage(1);
    };

    const sortOptions = [
        { value: 'popular', label: 'По популярности' },
        { value: 'price_asc', label: 'Сначала дешевле' },
        { value: 'price_desc', label: 'Сначала дороже' },
        { value: 'rating', label: 'По рейтингу' },
        { value: 'new', label: 'Новинки' },
    ];

    const handleQuickView = (product: Product) => {
        setQuickViewProduct(product);
        setIsQuickViewOpen(true);
    };

    const closeQuickView = () => {
        setIsQuickViewOpen(false);
        setQuickViewProduct(null);
    };

    const saleEndDate = new Date(bannerConfig.endDate);
    if (isNaN(saleEndDate.getTime())) {
        const now = new Date();
        saleEndDate.setDate(now.getDate() + 7);
    }

    const handlePriceChange = (min: number, max: number) => {
        updateUrl({ minPrice: min, maxPrice: max });
        setPage(1);
    };

    const handleBrandChange = (brand: string) => {
        // Toggle: clicking the already-selected brand deselects it
        const next = (brand === 'Все' || brand === currentBrand) ? '' : brand;
        updateUrl({ brand: next });
        setPage(1);
    };

    const handleSpecChange = (key: string, value: string) => {
        const newSpecs: Record<string, string[]> = { ...currentSpecs };
        const current = newSpecs[key] ?? [];
        if (current.includes(value)) {
            const next = current.filter(v => v !== value);
            if (next.length === 0) delete newSpecs[key];
            else newSpecs[key] = next;
        } else {
            newSpecs[key] = [...current, value];
        }
        const serialized: Record<string, string> = {};
        // Use | as delimiter to avoid conflict with spec values that contain commas (e.g. "Литиевая, съёмная")
        Object.entries(newSpecs).forEach(([k, arr]) => { serialized[k] = arr.join('|'); });
        updateUrl({ specs: serialized });
        setPage(1);
    };

    const handleReset = () => {
        const params = new URLSearchParams(searchParams.toString());
        ['brand', 'minPrice', 'maxPrice', 'onSale', 'isHit', 'isNew'].forEach(k => params.delete(k));
        Array.from(params.keys()).forEach(k => { if (k.startsWith('specs[')) params.delete(k); });
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
        setPage(1);
    };

    const handleOnSaleChange = (val: boolean) => {
        updateUrl({ onSale: val || '' });
        setPage(1);
    };

    const handleIsHitChange = (val: boolean) => {
        updateUrl({ isHit: val || '' });
        setPage(1);
    };

    const handleIsNewChange = (val: boolean) => {
        updateUrl({ isNew: val || '' });
        setPage(1);
    };

    const activeCategory = categoryslug
        ? categories.find(c => c.slug === categoryslug || c.slug === categoryslug?.toLowerCase())
        : undefined;
    const displayTitle = activeCategory?.name
        || (categoryslug ? brandCategories[categoryslug.toLowerCase()] : null)
        || 'Услуги';

    const isRootCatalog = !categoryslug && !searchQuery && (!currentBrand || currentBrand === 'Все') && !currentMinPrice && !currentMaxPrice && Object.keys(currentSpecs).length === 0 && !currentOnSale && !currentIsHit && !currentIsNew;

    if (isRootCatalog) {
        return (
            <div className="container px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8" suppressHydrationWarning>
                <JsonLd json={{
                    '@context': 'https://schema.org',
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                        { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://detailing.local' },
                        { '@type': 'ListItem', position: 2, name: 'Услуги', item: 'https://detailing.local/catalog' }
                    ]
                }} />

                <div className="text-center lg:text-left" suppressHydrationWarning>
                    <h1 className="text-4xl md:text-[2.75rem] font-black text-white font-heading tracking-tight mb-2">Услуги</h1>
                    <p className="text-gray-500 font-medium text-lg tracking-tight">Более {categories.reduce((acc, c) => acc + (c.productCount || 0), 0)} услуг</p>
                </div>

                {bannerConfig.isVisible && (
                    <div className="relative rounded-[2.5rem] overflow-hidden bg-[#151516] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.3)] group" suppressHydrationWarning>
                        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:scale-110 transition-transform duration-1000 ease-out" />
                        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-blue-500/10 to-transparent rounded-full blur-[60px] translate-y-1/2 -translate-x-1/2 pointer-events-none" />

                        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between p-10 md:p-12 gap-8" suppressHydrationWarning>
                            <div className="max-w-xl" suppressHydrationWarning>
                                <div className="flex items-center gap-3 mb-5">
                                    <span className="px-3.5 py-1.5 rounded-full bg-[#0a0a0a]/10 backdrop-blur-md text-white/90 border border-white/10 text-[11px] font-bold uppercase tracking-[0.15em] shadow-sm">
                                        {bannerConfig.tag}
                                    </span>
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black text-white mb-3 font-heading leading-[1.1] tracking-tight">{bannerConfig.title}</h2>
                                <p className="text-white/70 text-lg md:text-xl font-medium leading-relaxed tracking-tight">{bannerConfig.subtitle}</p>
                            </div>
                            <div className="bg-[#0a0a0a]/5 backdrop-blur-2xl rounded-[1.5rem] p-5 border border-white/10 shadow-2xl min-w-[300px]" suppressHydrationWarning>
                                <SaleTimer endDate={saleEndDate} label="До конца акции" />
                            </div>
                        </div>
                    </div>
                )}

                <div suppressHydrationWarning>
                    <div className="flex items-center justify-between mb-8 mt-4">
                        <h3 className="text-[1.35rem] font-bold text-white tracking-tight">Категории</h3>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4" suppressHydrationWarning>
                        {categories.map((category, i) => {
                            const GRADIENTS = [
                                'from-violet-500 to-purple-600',
                                'from-blue-500 to-cyan-500',
                                'from-orange-400 to-rose-500',
                                'from-emerald-400 to-teal-600',
                                'from-amber-400 to-orange-500',
                                'from-pink-500 to-fuchsia-600',
                                'from-sky-400 to-blue-600',
                                'from-lime-400 to-green-600',
                            ];
                            const grad = GRADIENTS[i % GRADIENTS.length];
                            return (
                                <Link
                                    key={category.id}
                                    href={`/catalog/${category.slug}`}
                                    className="group relative overflow-hidden rounded-[1.5rem] shadow-[0_2px_12px_rgba(0,0,0,0.07)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.15)] transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] block"
                                    style={{ aspectRatio: '4/5' }}
                                >
                                    {category.image ? (
                                        <Image
                                            src={category.image}
                                            alt={category.name}
                                            fill
                                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                                            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                        />
                                    ) : (
                                        <div className={`absolute inset-0 bg-gradient-to-br ${grad} flex items-center justify-center`}>
                                            <span className="text-white/30 font-black select-none" style={{ fontSize: 'clamp(3.5rem, 8vw, 6rem)' }}>
                                                {category.name[0]}
                                            </span>
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                                    <div className="absolute bottom-0 left-0 right-0 p-4">
                                        <p className="font-bold text-white text-[15px] leading-tight tracking-tight drop-shadow-sm">{category.name}</p>
                                        <p className="text-white/65 text-[12px] font-medium mt-0.5">{category.productCount || 0} товаров</p>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                <div className="pt-4" suppressHydrationWarning>
                    <FeaturedProducts />
                </div>
            </div>
        );
    }

    return (
        <div className="container px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
            <JsonLd json={{
                '@context': 'https://schema.org',
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://technohaos.by' },
                        { '@type': 'ListItem', position: 2, name: 'Услуги', item: 'https://detailing.local/catalog' },
                        ...(displayTitle !== 'Услуги' && rawSlug ? [{
                            '@type': 'ListItem',
                            position: 3,
                            name: displayTitle,
                            item: `https://detailing.local/catalog/${rawSlug}`
                        }] : [])
                    ]
                }} />

                {bannerConfig.isVisible && (
                    <div className={`relative rounded-[32px] overflow-hidden bg-gradient-to-r ${bannerConfig.backgroundGradient} p-8 md:p-12 shadow-xl ${bannerConfig.shadowColor}`}>
                        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#0a0a0a]/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div>
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0a0a0a]/20 backdrop-blur-md text-white border border-white/20 text-xs font-bold uppercase tracking-wider mb-3">
                                    <Tag size={12} />
                                    {bannerConfig.tag}
                                </div>
                                <h2 className="text-3xl md:text-4xl font-bold text-white mb-2 font-heading">{bannerConfig.title}</h2>
                                <p className="text-white/90 text-lg">{bannerConfig.subtitle}</p>
                            </div>
                            <div className="bg-[#0a0a0a]/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
                                <SaleTimer endDate={saleEndDate} label="До конца акции" />
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex flex-col gap-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <h1 className="text-4xl md:text-5xl font-bold text-white font-heading capitalize">
                            {displayTitle}
                        </h1>

                    <div className="flex items-center gap-2 overflow-x-auto min-h-[60px] py-1 px-1 no-scrollbar overflow-y-hidden mask-scroll">
                        <button
                            onClick={() => handleBrandChange('Все')}
                            className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 hover:scale-105 ${currentBrand === 'Все' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-[#111111] border border-zinc-700 text-gray-300 hover:border-primary/50 hover:text-primary'}`}
                        >
                            Все
                        </button>
                        {availableBrands.map(brand => (
                            <button
                                key={brand.name}
                                onClick={() => handleBrandChange(brand.name)}
                                className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 hover:scale-105 ${currentBrand === brand.name ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-[#111111] border border-zinc-700 text-gray-300 hover:border-primary/50 hover:text-primary'}`}
                            >
                                {brand.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between bg-[#111111]/90 p-4 rounded-2xl shadow-lg shadow-black/25 border border-zinc-800">
                    <div className="relative flex-1">
                        <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Поиск по каталогу..."
                            value={searchQuery}
                            onChange={handleSearchChange}
                            className="w-full h-12 pl-12 pr-4 bg-[#0a0a0a] border border-zinc-800 rounded-xl outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/15 transition-all text-sm text-white placeholder:text-gray-500"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="w-full lg:w-[240px]">
                            <Select
                                options={sortOptions}
                                value={sortBy}
                                onChange={handleSortChange}
                            />
                        </div>

                        <button
                            className="lg:hidden h-12 px-4 bg-[#0a0a0a] border border-zinc-800 rounded-xl flex items-center gap-2 font-medium text-gray-200 hover:border-primary/40 transition-colors"
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                        >
                            <SlidersHorizontal size={18} />
                            <span className="hidden sm:inline">Фильтры</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex gap-10 items-start">
                <aside className="w-[280px] flex-shrink-0 max-lg:hidden">
                    <FilterSidebar
                        totalCount={totalProducts}
                        minPrice={priceRange.min}
                        maxPrice={priceRange.max}
                        selectedMinPrice={currentMinPrice}
                        selectedMaxPrice={currentMaxPrice}
                        onPriceChange={handlePriceChange}
                        selectedBrand={currentBrand}
                        onBrandChange={handleBrandChange}
                        availableBrands={availableBrands}
                        availableSpecs={availableSpecs}
                        selectedSpecs={currentSpecs}
                        onSpecChange={handleSpecChange}
                        isCategoryPage={!!categoryslug}
                        onSale={currentOnSale}
                        isHit={currentIsHit}
                        isNew={currentIsNew}
                        onSaleChange={handleOnSaleChange}
                        onHitChange={handleIsHitChange}
                        onNewChange={handleIsNewChange}
                        onReset={handleReset}
                    />
                </aside>

                <div className="flex-1 min-h-[600px]">
                    {products.length === 0 && isLoading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3 md:gap-6 lg:gap-8">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-[#111111] h-[400px] rounded-[32px] animate-pulse border border-zinc-800/80" />
                            ))}
                        </div>
                    ) : products.length > 0 ? (
                        <div className={`transition-opacity duration-200 ${isLoading && page === 1 ? 'opacity-50 pointer-events-none' : ''}`}>
                            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3 md:gap-6 lg:gap-8">
                                {products.map((product, idx) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        onQuickView={handleQuickView}
                                        priority={idx < 4}
                                    />
                                ))}
                            </div>

                            {products.length < totalProducts && (
                                <div className="flex justify-center mt-12">
                                    <button
                                        onClick={() => setPage(p => p + 1)}
                                        disabled={isLoadingMore}
                                        className="h-14 px-8 rounded-2xl bg-[#1a1a1a] text-white font-bold border border-zinc-700 hover:bg-primary hover:border-primary hover:text-white transition-all flex items-center gap-3 disabled:opacity-50"
                                    >
                                        {isLoadingMore ? (
                                            <>
                                                <Loader2 className="animate-spin" size={20} />
                                                Загрузка...
                                            </>
                                        ) : (
                                            <>
                                                Показать еще
                                                <ChevronDown size={20} />
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-20 text-gray-500">
                            Товары не найдены
                        </div>
                    )}
                </div>
            </div>

            <div className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${isFilterOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsFilterOpen(false)} />
                <div className={`absolute right-0 top-0 bottom-0 w-full max-w-[320px] bg-[#0a0a0a] border-l border-zinc-800 shadow-2xl transition-transform duration-300 transform ${isFilterOpen ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}>
                    <div className="p-4">
                        <div className="flex justify-end mb-2">
                            <button onClick={() => setIsFilterOpen(false)} className="p-2 rounded-full hover:bg-[#0a0a0a]/10 text-gray-200">
                                <X size={24} />
                            </button>
                        </div>
                        <FilterSidebar
                            totalCount={totalProducts}
                            className="shadow-none border-none p-0"
                            onApply={() => setIsFilterOpen(false)}
                            minPrice={priceRange.min}
                            maxPrice={priceRange.max}
                            selectedMinPrice={currentMinPrice}
                            selectedMaxPrice={currentMaxPrice}
                            onPriceChange={handlePriceChange}
                            selectedBrand={currentBrand}
                            onBrandChange={handleBrandChange}
                            availableBrands={availableBrands}
                            availableSpecs={availableSpecs}
                            selectedSpecs={currentSpecs}
                            onSpecChange={handleSpecChange}
                            isCategoryPage={!!categoryslug}
                            onSale={currentOnSale}
                            isHit={currentIsHit}
                            isNew={currentIsNew}
                            onSaleChange={handleOnSaleChange}
                            onHitChange={handleIsHitChange}
                            onNewChange={handleIsNewChange}
                            onReset={handleReset}
                        />
                    </div>
                </div>
            </div>

            {isQuickViewOpen && (
                <QuickViewModal product={quickViewProduct} isOpen={isQuickViewOpen} onClose={closeQuickView} />
            )}
        </div>
    );
}

export default function CatalogClient(props: CatalogClientProps) {
    return (
        <main className="min-h-screen pt-4 md:pt-8 pb-20 bg-black">
            <Suspense fallback={
                <div className="container px-4 sm:px-6 lg:px-8">
                    <div className="animate-pulse space-y-8">
                        <div className="h-64 bg-[#111111] rounded-[32px] border border-zinc-800" />
                        <div className="flex gap-4">
                            <div className="w-[280px] h-96 bg-[#111111] rounded-2xl hidden lg:block border border-zinc-800" />
                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="h-[400px] bg-[#111111] rounded-[32px] border border-zinc-800" />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            }>
                <CatalogContent {...props} />
            </Suspense>
        </main>
    );
}
