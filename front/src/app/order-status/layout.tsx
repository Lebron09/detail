import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Статус заказа — TechnoHaos',
  robots: { index: false, follow: false },
};

export default function OrderStatusLayout({ children }: { children: React.ReactNode }) {
  return children;
}
