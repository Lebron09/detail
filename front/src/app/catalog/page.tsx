import { Metadata } from 'next';
import CatalogClient from './CatalogClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCategories } from '@/lib/api/categories';
import { getSettings } from '@/lib/api/settings';

// Root catalog: categories change rarely — regenerate once per hour
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: 'Услуги | Perfect Look',
        description: 'Широкий ассортимент услуг детейлинга и ухода за автомобилем. Perfect Look.',
        alternates: {
            canonical: 'https://detailing.local/catalog',
        },
        openGraph: {
            title: 'Услуги | Perfect Look',
            description: 'Широкий ассортимент услуг детейлинга и ухода за автомобилем.',
            type: 'website',
            url: 'https://detailing.local/catalog',
        },
    };
}

export default async function CatalogPage() {
    const [categories, settings] = await Promise.all([
        getCategories(),
        getSettings(),
    ]);

    const bannerConfig = {
        title: settings.catalogBannerTitle || 'Скидки на услуги до 30%',
        subtitle: settings.catalogBannerSubtitle || 'На топовые позиции по уходу за авто',
        tag: settings.catalogBannerTag || 'Акция месяца',
        endDate: settings.catalogBannerEndDate || '2026-03-01',
        backgroundGradient: 'from-red-900 to-primary',
        shadowColor: 'shadow-red-500/20',
        isVisible: settings.catalogBannerIsVisible === undefined
            ? true
            : settings.catalogBannerIsVisible === 'true',
    };

    const breadcrumbJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://detailing.local' },
            { '@type': 'ListItem', position: 2, name: 'Услуги', item: 'https://detailing.local/catalog' },
        ],
    };

    const itemListJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Услуги детейлинга — Perfect Look',
        url: 'https://detailing.local/catalog',
        numberOfItems: categories.length,
        itemListElement: categories.map((cat, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: cat.name,
            url: `https://detailing.local/catalog/${cat.slug}`,
        })),
    };

    return (
        <>
            <JsonLd json={breadcrumbJsonLd} />
            <JsonLd json={itemListJsonLd} />
            <CatalogClient
                initialCategories={categories}
                initialBannerConfig={bannerConfig}
            />
        </>
    );
}
