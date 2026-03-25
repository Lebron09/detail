import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'О компании — TechnoHaos',
  description: 'TechnoHaos — интернет-магазин техники в Минске. Узнайте о нашей компании: история, ценности, команда, почему нам доверяют тысячи покупателей по всей Беларуси.',
  alternates: {
    canonical: 'https://technohaos.by/about',
  },
  openGraph: {
    title: 'О компании TechnoHaos — интернет-магазин техники в Минске',
    description: 'TechnoHaos — официальный дилер ведущих мировых брендов. Надёжность, гарантия качества, быстрая доставка по Беларуси.',
    url: 'https://technohaos.by/about',
    type: 'website',
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
