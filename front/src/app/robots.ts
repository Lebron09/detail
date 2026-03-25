import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/profile/',
          '/cart/',
          '/checkout/',
          '/auth/',
          '/wishlist/',
          '/api/',
          '/compare/',
          '/order-status/',
          '/*?sort=*',
          '/*?page=*',
          '/*?brand=*',
          '/*?minPrice=*',
          '/*?maxPrice=*',
        ],
      },
      // Block AI training crawlers
      {
        userAgent: 'GPTBot',
        disallow: ['/'],
      },
      {
        userAgent: 'Google-Extended',
        disallow: ['/'],
      },
      {
        userAgent: 'CCBot',
        disallow: ['/'],
      },
    ],
    sitemap: 'https://technohaos.by/sitemap.xml',
  };
}
