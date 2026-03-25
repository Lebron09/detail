import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Гарантия и сервис — TechnoHaos',
  description: 'Гарантийное обслуживание товаров TechnoHaos. Официальная гарантия производителя на всю технику, условия обмена и возврата, порядок обращения в сервисный центр.',
  alternates: {
    canonical: 'https://technohaos.by/warranty',
  },
  openGraph: {
    title: 'Гарантия и сервис — TechnoHaos',
    description: 'Официальная гарантия на всю технику. Условия обмена, возврата и сервисного обслуживания.',
    url: 'https://technohaos.by/warranty',
    type: 'website',
  },
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'На все ли товары распространяется гарантия?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Да, все товары в нашем магазине сопровождаются официальной гарантией производителя. Срок гарантии указан на странице каждого товара.',
      },
    },
    {
      '@type': 'Question',
      name: 'Как обратиться по гарантии?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Для обращения по гарантии свяжитесь с нами по телефону +375 29 626-70-70 или приезжайте по адресу: г. Минск, ул. Центральная, 1А/1 с документом, подтверждающим оказание услуги.',
      },
    },
    {
      '@type': 'Question',
      name: 'Можно ли вернуть товар, если он не подошёл?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Да, вы можете вернуть товар надлежащего качества в течение 14 дней с момента покупки при сохранении товарного вида, потребительских свойств и документов, подтверждающих факт покупки.',
      },
    },
    {
      '@type': 'Question',
      name: 'Что делать, если товар оказался неисправным?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'При обнаружении неисправности обратитесь к нам в течение гарантийного срока. Мы организуем диагностику и ремонт в авторизованном сервисном центре или замену товара.',
      },
    },
    {
      '@type': 'Question',
      name: 'Какой срок гарантии на технику?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Срок гарантии зависит от производителя и типа товара — как правило, от 12 до 24 месяцев. Точный срок указан в гарантийном талоне и на странице товара.',
      },
    },
  ],
};

export default function WarrantyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd json={faqJsonLd} />
      {children}
    </>
  );
}
