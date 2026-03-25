import type { Metadata } from 'next';
import { getSaleProducts } from '@/lib/api/products';
import { getSettings } from '@/lib/api/settings';
import { JsonLd } from '@/components/seo/JsonLd';
import PromotionsClient from './PromotionsClient';

export const revalidate = 300; // 5 min — sale products change, but not every second

export const metadata: Metadata = {
    title: 'Акции и скидки | TechnoHaos',
    description: 'Лучшие акции и скидки на технику в Минске. Смартфоны, телевизоры, ноутбуки по сниженным ценам в интернет-магазине TechnoHaos.',
    alternates: { canonical: 'https://technohaos.by/promotions' },
    openGraph: {
        title: 'Акции и скидки | TechnoHaos',
        description: 'Лучшие акции и скидки на технику в Минске. Смартфоны, телевизоры, ноутбуки по сниженным ценам.',
        url: 'https://technohaos.by/promotions',
        type: 'website',
    },
};

export default async function PromotionsPage() {
    const [products, settings] = await Promise.all([
        getSaleProducts(),
        getSettings(),
    ]);

    const isBannerVisible = settings.promotionsBannerIsVisible !== 'false';
    const bannerTitle = settings.promotionsBannerTitle || settings.catalogBannerTitle || 'Зимняя распродажа!';
    const bannerSubtitle = settings.promotionsBannerSubtitle || settings.catalogBannerSubtitle || 'Скидки до 30% на популярную технику';
    const bannerEndDate = settings.catalogBannerEndDate;

    const offerListJsonLd = products.length > 0 ? {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Акции и скидки — TechnoHaos',
        url: 'https://technohaos.by/promotions',
        numberOfItems: products.length,
        itemListElement: products.slice(0, 20).map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
                '@type': 'Product',
                name: p.title,
                url: `https://technohaos.by/catalog/${p.id}`,
                image: p.image,
                offers: {
                    '@type': 'Offer',
                    price: Number(p.price),
                    priceCurrency: 'BYN',
                    availability: 'https://schema.org/InStock',
                },
            },
        })),
    } : null;

    return (
        <>
            {offerListJsonLd && <JsonLd json={offerListJsonLd} />}
            <PromotionsClient
                products={products}
                bannerTitle={bannerTitle}
                bannerSubtitle={bannerSubtitle}
                bannerEndDate={bannerEndDate}
                isBannerVisible={isBannerVisible}
            />
        </>
    );
}
