import type { Metadata } from 'next';
import { Inter, Montserrat } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { ClientOnlyDynamicLayout } from '@/components/layout/ClientOnlyDynamicLayout';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { getSettings } from '@/lib/api/settings';
import { getCategories } from '@/lib/api/categories';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://detailing.local'),
  title: {
    default: 'Perfect Look — детейлинг и мойка в Минске',
    template: '%s | Perfect Look',
  },
  description: 'Perfect Look: профессиональный детейлинг, мойка, химчистка, полировка и защита кузова в Минске.',
  openGraph: {
    title: 'Perfect Look — детейлинг и мойка в Минске',
    description: 'Детейлинг-центр: мойка, уход за кузовом и салоном, защитные покрытия.',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://detailing.local',
    siteName: 'Perfect Look',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Perfect Look — Service & Wash',
      },
    ],
    locale: 'ru_RU',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Perfect Look — детейлинг и мойка в Минске',
    description: 'Детейлинг-центр в Минске: мойка, полировка, химчистка и защита авто.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  // Add verification codes from Google Search Console and Yandex.Webmaster
  verification: {
    google: 'V0GlplnHPpquE0LnHIwmUrCXFJww0zDTWP28hn9dcIo',
    yandex: 'b86f1b006c4c4fd3',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings();
  const rawCategories = await getCategories();

  return (
    <html lang="ru" className="overflow-x-hidden" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fra1.digitaloceanspaces.com" />
        <link rel="dns-prefetch" href="https://fra1.digitaloceanspaces.com" />
      </head>
      <body className={`${inter.variable} ${montserrat.variable} antialiased selection:bg-primary selection:text-white overflow-x-hidden`} suppressHydrationWarning>
        <Providers>
          <ScrollProgressBar />
          <Header settings={settings} rawCategories={rawCategories} />
          {children}
          <Footer settings={settings} />
          <ClientOnlyDynamicLayout />
        </Providers>
      </body>
    </html>
  );
}
