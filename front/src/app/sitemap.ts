import { MetadataRoute } from 'next';
import { getProducts } from '@/lib/api/products';
import { getCategories } from '@/lib/api/categories';

// Regenerate once per day — sitemap doesn't need to be fresh on every request
export const revalidate = 86400;

const BASE_URL = 'https://technohaos.by';

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  { url: BASE_URL, changeFrequency: 'daily', priority: 1.0 },
  { url: `${BASE_URL}/catalog`, changeFrequency: 'daily', priority: 0.9 },
  { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.5 },
  { url: `${BASE_URL}/contacts`, changeFrequency: 'monthly', priority: 0.7 },
  { url: `${BASE_URL}/delivery`, changeFrequency: 'monthly', priority: 0.6 },
  { url: `${BASE_URL}/promotions`, changeFrequency: 'daily', priority: 0.8 },
  { url: `${BASE_URL}/warranty`, changeFrequency: 'monthly', priority: 0.5 },
  { url: `${BASE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
  { url: `${BASE_URL}/refund`, changeFrequency: 'yearly', priority: 0.3 },
  { url: `${BASE_URL}/legal-entities`, changeFrequency: 'monthly', priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let categoryRoutes: MetadataRoute.Sitemap = [];
  try {
    const categories = await getCategories();
    const flattenSlugs = (cats: any[]): string[] => {
      const result: string[] = [];
      cats.forEach(c => {
        if (c.slug) result.push(c.slug);
        if (c.children?.length) result.push(...flattenSlugs(c.children));
      });
      return result;
    };

    categoryRoutes = flattenSlugs(categories).map(slug => ({
      url: `${BASE_URL}/catalog/${slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
  } catch (error) {
    console.warn('Sitemap: failed to fetch categories', error);
  }

  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    // Product detail pages use /catalog/{id} — single numeric segment
    const { data: products } = await getProducts({ limit: 1000, inStock: true });
    productRoutes = products.map(product => ({
      url: `${BASE_URL}/catalog/${product.id}`,
      ...(product.updatedAt ? { lastModified: new Date(product.updatedAt) } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));
  } catch (error) {
    console.warn('Sitemap: failed to fetch products', error);
  }

  return [...STATIC_ROUTES, ...categoryRoutes, ...productRoutes];
}
