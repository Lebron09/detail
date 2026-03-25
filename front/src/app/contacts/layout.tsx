import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';

const site = process.env.NEXT_PUBLIC_APP_URL || 'https://detailing.local';

export const metadata: Metadata = {
  title: 'Контакты — Perfect Look Service & Wash',
  description: 'Perfect Look: г. Минск, ул. Центральная, 1А/1. Телефон +375 29 626-70-70. Мойка, детейлинг, шиномонтаж.',
  alternates: {
    canonical: `${site}/contacts`,
  },
  openGraph: {
    title: 'Контакты Perfect Look Service & Wash',
    description: 'Минск, ул. Центральная, 1А/1. Тел: +375 29 626-70-70.',
    url: `${site}/contacts`,
    type: 'website',
  },
};

const contactPageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: 'Контакты Perfect Look Service & Wash',
  url: `${site}/contacts`,
  mainEntity: {
    '@type': 'LocalBusiness',
    '@id': `${site}/#organization`,
    name: 'Perfect Look Service & Wash',
    telephone: '+375296267070',
    email: 'detailingstudio.by@gmail.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'г. Минск, ул. Центральная, 1А/1',
      addressLocality: 'Минск',
      addressCountry: 'BY',
    },
    sameAs: ['https://yandex.by/maps/org/perfect_look_service_wash/173853106722/'],
  },
};

export default function ContactsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd json={contactPageJsonLd} />
      {children}
    </>
  );
}
