import type { Metadata } from 'next';
import { About } from "@/components/home/About";
import { Consultation } from "@/components/home/Consultation";
import { ConsultationBanner } from "@/components/home/ConsultationBanner";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { RecommendedSection } from "@/components/home/RecommendedSection";
import { Reviews } from "@/components/home/Reviews";
import { WhyUs } from "@/components/home/WhyUs";
import { getPromos } from "@/lib/api/settings";
import { getCategories } from "@/lib/api/categories";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: 'Detailing Studio — детейлинг сервис в Минске',
  description: 'Профессиональный детейлинг: полировка, химчистка, керамика, антидождь и оклейка защитной пленкой. Качественный уход за автомобилем в Минске.',
  alternates: {
    canonical: 'https://detailing.local',
  },
  openGraph: {
    title: 'Detailing Studio — детейлинг сервис в Минске',
    description: 'Полировка, химчистка, защитные покрытия и полный уход за автомобилем.',
    url: 'https://detailing.local',
    type: 'website',
  },
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AutoRepair',
  '@id': 'https://detailing.local/#organization',
  name: 'Perfect Look Service & Wash',
  url: 'https://detailing.local',
  logo: {
    '@type': 'ImageObject',
    url: 'https://detailing.local/assets/logo-perfect-look.png',
    width: 400,
    height: 112,
  },
  image: 'https://detailing.local/og-image.jpg',
  description: 'Детейлинг-центр в Минске: полировка, химчистка, керамика, защита кузова и салона.',
  telephone: '+375296267070',
  email: 'detailingstudio.by@gmail.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'г. Минск, ул. Центральная, 1А/1',
    addressLocality: 'Минск',
    addressCountry: 'BY',
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '09:00',
      closes: '21:00',
    },
  ],
  sameAs: [
    'https://t.me/detailingstudio',
  ],
  priceRange: '$$',
  currenciesAccepted: 'BYN',
  paymentAccepted: 'Cash, Credit Card',
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://detailing.local/#website',
  url: 'https://detailing.local',
  name: 'Detailing Studio',
  description: 'Сайт детейлинг-сервиса',
  publisher: { '@id': 'https://detailing.local/#organization' },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://detailing.local/catalog?q={search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
};

export default async function Home() {
  const [promos, rawCategories] = await Promise.all([
    getPromos(),
    getCategories(),
  ]);

  return (
    <main className="min-h-screen bg-black text-white">
      <JsonLd json={organizationJsonLd} />
      <JsonLd json={websiteJsonLd} />
      <Hero promos={promos} rawCategories={rawCategories} />
      <FeaturedProducts />
      <RecommendedSection />
      <WhyUs />
      <Reviews />
      <ConsultationBanner />
      <About />
    </main>
  );
}
