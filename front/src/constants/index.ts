export { SPEC_CONFIG, getSpecLabel } from '@/lib/specs';

export const MAX_COMPARE_ITEMS = 4;


export const CATEGORIES = [
    { id: 'polishing', name: 'Полировка кузова', slug: 'polishing' },
    { id: 'interior', name: 'Химчистка салона', slug: 'interior' },
    { id: 'protection', name: 'Защитные покрытия', slug: 'protection' },
    { id: 'wrapping', name: 'Оклейка пленкой', slug: 'wrapping' },
] as const;


export const POPULAR_BRANDS = [
    'Koch Chemie',
    'CarPro',
    'Gyeon',
    '3M',
    'Sonax',
] as const;


export const NAV_LINKS = [
    { href: '/', label: 'Главная' },
    { href: '/catalog', label: 'Каталог' },
    { href: '/promotions', label: 'Акции' },
    { href: '/contacts', label: 'Контакты' },
] as const;


export const SOCIAL_LINKS = {
    telegram: 'https://t.me/detailingstudio',
    instagram: 'https://instagram.com/detailingstudio',
    youtube: 'https://youtube.com/@detailingstudio',
    tiktok: 'https://tiktok.com/@detailingstudio',
} as const;


/** Данные точки: [Perfect Look на Яндекс.Картах](https://yandex.by/maps/org/perfect_look_service_wash/173853106722/) */
export const CONTACT_INFO = {
    phone: '+375 29 626-70-70',
    phoneRaw: '+375296267070',
    email: 'detailingstudio.by@gmail.com',
    address: 'г. Минск, ул. Центральная, 1А/1',
    mapsYandexUrl: 'https://yandex.by/maps/org/perfect_look_service_wash/173853106722/',
    unp: '',
    companyName: 'Perfect Look Service & Wash',
} as const;
