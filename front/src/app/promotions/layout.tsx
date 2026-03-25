import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Акции и скидки — TechnoHaos',
  description: 'Актуальные акции, скидки и специальные предложения в интернет-магазине TechnoHaos. Скидки на смартфоны, ноутбуки, телевизоры и другую технику.',
  alternates: {
    canonical: 'https://technohaos.by/promotions',
  },
  openGraph: {
    title: 'Акции и скидки — TechnoHaos',
    description: 'Актуальные акции и специальные предложения на технику и электронику.',
    url: 'https://technohaos.by/promotions',
    type: 'website',
  },
};

export default function PromotionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
