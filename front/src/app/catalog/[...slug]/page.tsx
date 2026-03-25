import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductById, getProducts, getProductFilters, getAddonsByContext } from '@/lib/api/products';
import { getCategories } from '@/lib/api/categories';
import { getSettings } from '@/lib/api/settings';
import ProductDetails from '@/components/product/ProductDetails';
import CatalogClient from '../CatalogClient';
import { JsonLd } from '@/components/seo/JsonLd';

// ISR: revalidate every 60s — balances freshness with edge cache performance
export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  // Product detail page
  if (slug.length === 1 && /^\d+$/.test(slug[0])) {
    const id = Number(slug[0]);
    const product = await getProductById(id);
    if (!product) return { title: 'Товар не найден' };

    const descriptionText = product.description
      ? product.description.substring(0, 160).replace(/<[^>]*>?/gm, '')
      : `Купить ${product.title} по выгодной цене в Минске. Официальная гарантия, быстрая доставка.`;

    return {
      title: `${product.title} | Купить в TechnoHaos по выгодной цене`,
      description: descriptionText,
      alternates: {
        canonical: `https://technohaos.by/catalog/${slug[0]}`,
      },
      openGraph: {
        title: `${product.title} | TechnoHaos`,
        description: descriptionText,
        images: [{ url: product.image, width: 800, height: 600, alt: product.title }],
        type: 'website', // Next.js doesn't support 'product' type natively; og:type=product is set via JSON-LD
      },
      twitter: {
        card: 'summary_large_image',
        title: product.title,
        description: descriptionText,
        images: [product.image],
      },
    };
  }

  // Category page
  const categorySlug = slug[0].toLowerCase();
  try {
    const categories = await getCategories();
    const cat = categories.find(c => c.slug === categorySlug);
    const categoryName = cat?.name || categorySlug;
    const title = `${categoryName} — купить в интернет-магазине TechnoHaos`;
    const description = `Купить ${categoryName.toLowerCase()} по выгодным ценам в Минске. Большой выбор, официальная гарантия, быстрая доставка по всей Беларуси.`;

    return {
      title,
      description,
      alternates: {
        canonical: `https://technohaos.by/catalog/${categorySlug}`,
      },
      openGraph: {
        title,
        description,
        type: 'website',
        url: `https://technohaos.by/catalog/${categorySlug}`,
      },
    };
  } catch {
    return { title: `${categorySlug} | TechnoHaos` };
  }
}

export default async function CatalogSlugPage({ params }: Props) {
  const { slug } = await params;

  // Single numeric segment = product detail page
  if (slug.length === 1 && /^\d+$/.test(slug[0])) {
    const id = Number(slug[0]);
    const product = await getProductById(id);
    if (!product) notFound();

    const productUrl = `https://technohaos.by/catalog/${slug[0]}`;
    const productImages = product.image ? [product.image] : [];
    const brandName = product.specs?.brand;

    const productJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      image: productImages,
      description: product.description
        ? product.description.replace(/<[^>]*>?/gm, '').substring(0, 500)
        : `Купить ${product.title} по выгодной цене в Минске. Официальная гарантия, быстрая доставка.`,
      sku: product.productCode || product.id.toString(),
      mpn: product.productCode || product.id.toString(),
      ...(brandName ? {
        brand: {
          '@type': 'Brand',
          name: brandName,
        },
      } : {}),
      offers: {
        '@type': 'Offer',
        url: productUrl,
        price: product.price,
        priceCurrency: 'BYN',
        availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          name: 'TechnoHaos',
          url: 'https://technohaos.by',
        },
        priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        shippingDetails: {
          '@type': 'OfferShippingDetails',
          shippingRate: {
            '@type': 'MonetaryAmount',
            value: 0,
            currency: 'BYN',
          },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' },
          },
          shippingDestination: {
            '@type': 'DefinedRegion',
            addressCountry: 'BY',
          },
        },
      },
      ...(product.reviewCount > 0 ? {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.rating,
          reviewCount: product.reviewCount,
          bestRating: 5,
          worstRating: 1,
        },
      } : {}),
    };

    const addons = await getAddonsByContext(product.category.id, product.id);

    const categoryName = product.category?.name || 'Каталог';
    const categorySlugForBreadcrumb = product.category?.slug;

    const breadcrumbJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://technohaos.by' },
        { '@type': 'ListItem', position: 2, name: 'Каталог', item: 'https://technohaos.by/catalog' },
        ...(categorySlugForBreadcrumb ? [{
          '@type': 'ListItem',
          position: 3,
          name: categoryName,
          item: `https://technohaos.by/catalog/${categorySlugForBreadcrumb}`,
        }] : []),
        {
          '@type': 'ListItem',
          position: categorySlugForBreadcrumb ? 4 : 3,
          name: product.title,
          item: productUrl,
        },
      ],
    };

    return (
      <>
        <JsonLd json={productJsonLd} />
        <JsonLd json={breadcrumbJsonLd} />
        <ProductDetails product={product} addons={addons} />
      </>
    );
  }

  // Category slug(s) — prefetch all data on the server
  const categorySlug = slug[0].toLowerCase();

  const [categories, productsResult, filters, settings] = await Promise.all([
    getCategories(),
    getProducts({ category: categorySlug, limit: 12, page: 1, sortBy: 'popularity', sortOrder: 'desc' }),
    getProductFilters(categorySlug),
    getSettings(),
  ]);

  const category = categories.find(c => c.slug === categorySlug);
  const categoryName = category?.name || categorySlug;
  const categoryUrl = `https://technohaos.by/catalog/${categorySlug}`;

  const bannerConfig = {
    title: settings.catalogBannerTitle || 'Скидки до 30%',
    subtitle: settings.catalogBannerSubtitle || 'На топовые позиции электроники и техники для дома',
    tag: settings.catalogBannerTag || 'Зимняя распродажа',
    endDate: settings.catalogBannerEndDate || '2026-03-01',
    backgroundGradient: 'from-violet-600 to-indigo-600',
    shadowColor: 'shadow-indigo-500/20',
    isVisible: settings.catalogBannerIsVisible === undefined
      ? true
      : settings.catalogBannerIsVisible === 'true',
  };

  // Server-side structured data for category pages — guaranteed in initial HTML
  const categoryBreadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://technohaos.by' },
      { '@type': 'ListItem', position: 2, name: 'Каталог', item: 'https://technohaos.by/catalog' },
      { '@type': 'ListItem', position: 3, name: categoryName, item: categoryUrl },
    ],
  };

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: categoryName,
    description: `Купить ${categoryName.toLowerCase()} в Минске. ${productsResult.total} товаров в наличии.`,
    url: categoryUrl,
    numberOfItems: productsResult.total,
    itemListElement: productsResult.data.slice(0, 10).map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: product.title,
        url: `https://technohaos.by/catalog/${product.id}`,
        image: product.image ? [product.image] : undefined,
        ...(product.specs?.brand ? { brand: { '@type': 'Brand', name: product.specs.brand } } : {}),
        offers: {
          '@type': 'Offer',
          price: product.price,
          priceCurrency: 'BYN',
          availability: product.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          seller: { '@type': 'Organization', name: 'TechnoHaos' },
        },
        ...(product.reviewCount > 0 ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        } : {}),
      },
    })),
  };

  return (
    <>
      <JsonLd json={categoryBreadcrumbJsonLd} />
      <JsonLd json={itemListJsonLd} />
      <CatalogClient
        initialCategories={categories}
        initialProducts={productsResult.data}
        initialTotal={productsResult.total}
        initialFilters={filters}
        initialBannerConfig={bannerConfig}
        prefetchedSlug={categorySlug}
      />
    </>
  );
}

export async function generateStaticParams() {
  try {
    const [categories, { data: products }] = await Promise.all([
      getCategories(),
      getProducts({ limit: 100 }),
    ]);
    const productParams = products?.map((p) => ({ slug: [String(p.id)] })) || [];
    const categoryParams = categories?.map((c) => ({ slug: [c.slug] })) || [];
    return [...productParams, ...categoryParams];
  } catch (error) {
    console.warn('generateStaticParams failed to fetch data, returning empty array. Pages will be generated dynamically.', error);
    return [];
  }
}
