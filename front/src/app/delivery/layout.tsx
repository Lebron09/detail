import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Доставка и оплата — TechnoHaos',
  description: 'Условия доставки товаров TechnoHaos по Минску и всей Беларуси. Курьерская доставка в тот же день, самовывоз, оплата картой и наличными. Доставка бесплатно.',
  alternates: {
    canonical: 'https://technohaos.by/delivery',
  },
  openGraph: {
    title: 'Доставка и оплата — TechnoHaos',
    description: 'Бесплатная доставка по Минску и Беларуси. Курьер в тот же день при заказе до 14:00.',
    url: 'https://technohaos.by/delivery',
    type: 'website',
  },
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Как осуществляется доставка по Минску?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Доставка по Минску осуществляется в тот же день при заказе до 14:00. Доставка бесплатная.',
      },
    },
    {
      '@type': 'Question',
      name: 'Как осуществляется доставка по Беларуси?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Доставка курьером или почтой в любой населённый пункт Беларуси. Доставка бесплатная.',
      },
    },
    {
      '@type': 'Question',
      name: 'Можно ли забрать заказ самостоятельно?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Да, вы можете забрать заказ самовывозом из нашего магазина по адресу: г. Минск, Красная улица, 7. Режим работы: ежедневно с 9:00 до 21:00.',
      },
    },
    {
      '@type': 'Question',
      name: 'Какие способы оплаты доступны?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Принимаем оплату банковской картой (Visa, Mastercard, Белкарт) онлайн или при получении, наличными при получении, а также оплату частями через банки-партнёры.',
      },
    },
    {
      '@type': 'Question',
      name: 'Возможна ли оплата частями?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Да, мы работаем с банками-партнёрами и предлагаем оформление рассрочки или оплаты частями на покупку техники.',
      },
    },
  ],
};

export default function DeliveryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd json={faqJsonLd} />
      {children}
    </>
  );
}
