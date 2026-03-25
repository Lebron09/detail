import { type Metadata } from 'next';
import { type Product } from '@/types';
import { env } from './env';

interface SeoConfig {
    title: string;
    description: string;
    keywords?: string[];
    image?: string;
    noIndex?: boolean;
    canonical?: string;
}


export function generateMetadata(config: SeoConfig): Metadata {
    const { title, description, keywords, image, noIndex, canonical } = config;

    const fullTitle = title.includes(env.appName) ? title : `${title} | ${env.appName}`;

    return {
        title: fullTitle,
        description,
        keywords: keywords?.join(', '),
        robots: noIndex ? 'noindex, nofollow' : 'index, follow',
        alternates: canonical ? { canonical } : undefined,
        openGraph: {
            title: fullTitle,
            description,
            url: canonical || env.appUrl,
            siteName: env.appName,
            images: image ? [{ url: image, width: 1200, height: 630 }] : undefined,
            type: 'website',
        },
        twitter: {
            card: 'summary_large_image',
            title: fullTitle,
            description,
            images: image ? [image] : undefined,
        },
    };
}


export function generateProductSchema(product: Product): string {
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        description: product.title,
        sku: product.productCode,
        image: `${env.appUrl}${product.image}`,
        brand: {
            '@type': 'Brand',
            name: product.specs.brand || 'Perfect Look',
        },
        offers: {
            '@type': 'Offer',
            url: `${env.appUrl}/catalog/${product.id}`,
            priceCurrency: 'BYN',
            price: product.price,
            availability: product.inStock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            seller: {
                '@type': 'Organization',
                name: env.appName,
            },
        },
        aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
        },
    };

    return JSON.stringify(schema);
}


export function generateOrganizationSchema(): string {
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: env.appName,
        url: env.appUrl,
        logo: `${env.appUrl}/assets/logo-perfect-look.png`,
        contactPoint: {
            '@type': 'ContactPoint',
            telephone: '+375-29-626-70-70',
            contactType: 'customer service',
            areaServed: 'BY',
            availableLanguage: ['Russian', 'Belarusian'],
        },
        address: {
            '@type': 'PostalAddress',
            streetAddress: 'г. Минск, ул. Центральная, 1А/1',
            addressLocality: 'Минск',
            addressCountry: 'BY',
        },
        sameAs: [
            'https://yandex.by/maps/org/perfect_look_service_wash/173853106722/',
            'https://instagram.com/detailingstudio',
        ],
    };

    return JSON.stringify(schema);
}


export function generateBreadcrumbSchema(
    items: Array<{ name: string; url: string }>
): string {
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: `${env.appUrl}${item.url}`,
        })),
    };

    return JSON.stringify(schema);
}
