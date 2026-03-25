import { type Product } from '@/types';


export type { Product };


const categories = {
    Wash: { id: 1, name: 'МОЙКА (комплексы)', image: '/assets/12.png', slug: 'moyka' },
    WashExtra: { id: 2, name: 'ДОП. УСЛУГИ МОЙКИ', image: '/assets/13.png', slug: 'dop-uslugi' },
    Treatment: { id: 3, name: 'ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА', image: '/assets/24.png', slug: 'obrabotka' },
    TireService: { id: 4, name: 'ШИНОМОНТАЖ (легковые / минивэн)', image: '/assets/11.png', slug: 'shinomontazh' },
};

const normalizeLabel = (value?: string): string =>
    (value ?? '')
        .replace('🚿 ', '')
        .replace('🧽 ', '')
        .replace('✨ ', '')
        .replace('🛞 ', '')
        .trim();

const rawProducts: Product[] = [
    {
        id: 1,
        title: 'Мойка без сушки',
        price: 17,
        image: '/assets/13.png',
        category: categories.Wash,
        productCode: 'WASH-001',
        description: 'Размеры авто: 17р / 20р / 25р',
        rating: 4.8,
        reviewCount: 154,
        inStock: true,
        isHit: true,
        specs: {
            year: 2026,
            brand: '🚿 МОЙКА (комплексы)'
        }
    },
    {
        id: 2,
        title: 'Комплекс "Стандарт"',
        price: 28,
        image: '/assets/11.png',
        category: categories.Wash,
        productCode: 'WASH-002',
        description: 'Размеры авто: 28р / 33р / 43р',
        rating: 4.9,
        reviewCount: 211,
        inStock: true,
        isHit: true,
        specs: {
            year: 2026,
            brand: '🚿 МОЙКА (комплексы)'
        }
    },
    {
        id: 3,
        title: 'Комплекс "Комфорт"',
        price: 45,
        image: '/assets/12.png',
        category: categories.Wash,
        productCode: 'WASH-003',
        description: 'Размеры авто: 45р / 52р / 66р',
        rating: 4.8,
        reviewCount: 134,
        inStock: true,
        isNew: true,
        specs: {
            year: 2026,
            brand: '🚿 МОЙКА (комплексы)'
        }
    },
    {
        id: 4,
        title: 'Комплекс "Премиум"',
        price: 65,
        image: '/assets/13.png',
        category: categories.Wash,
        productCode: 'WASH-004',
        description: 'Размеры авто: 65р / 77р / 100р',
        rating: 4.7,
        reviewCount: 102,
        inStock: true,
        isHit: true,
        specs: {
            year: 2026,
            brand: '🚿 МОЙКА (комплексы)'
        }
    },
    {
        id: 5,
        title: 'Комплекс "Премиум Голд"',
        price: 105,
        image: '/assets/3.png',
        category: categories.Wash,
        productCode: 'WASH-005',
        description: 'Размеры авто: 105р / 120р / 145р',
        rating: 4.9,
        reviewCount: 88,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🚿 МОЙКА (комплексы)'
        }
    },
    {
        id: 6,
        title: 'Пылесос салона',
        price: 14,
        image: '/assets/13.png',
        category: categories.WashExtra,
        productCode: 'EXTRA-001',
        description: 'Размеры авто: 14р / 16р / 20р',
        rating: 4.7,
        reviewCount: 63,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🧽 ДОП. УСЛУГИ МОЙКИ'
        }
    },
    {
        id: 7,
        title: 'Пылесос багажника',
        price: 4,
        image: '/assets/24.png',
        category: categories.WashExtra,
        productCode: 'EXTRA-002',
        description: 'Фиксированная цена: 4р',
        rating: 4.6,
        reviewCount: 51,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🧽 ДОП. УСЛУГИ МОЙКИ'
        }
    },
    {
        id: 8,
        title: 'Очистка лобового стекла',
        price: 6,
        image: '/assets/13.png',
        category: categories.WashExtra,
        productCode: 'EXTRA-003',
        description: 'Фиксированная цена: 6р',
        rating: 4.6,
        reviewCount: 39,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🧽 ДОП. УСЛУГИ МОЙКИ'
        }
    },
    {
        id: 9,
        title: 'Очистка всех стекол',
        price: 14,
        image: '/assets/1.png',
        category: categories.WashExtra,
        productCode: 'EXTRA-004',
        description: 'Размеры авто: 14р / 16р / 20р',
        rating: 4.7,
        reviewCount: 58,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🧽 ДОП. УСЛУГИ МОЙКИ'
        }
    },
    {
        id: 10,
        title: 'Влажная уборка салона',
        price: 14,
        image: '/assets/1.png',
        category: categories.WashExtra,
        productCode: 'EXTRA-005',
        description: 'Размеры авто: 14р / 16р / 20р',
        rating: 4.8,
        reviewCount: 74,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🧽 ДОП. УСЛУГИ МОЙКИ'
        }
    },
    {
        id: 11,
        title: 'Мойка / сухая чистка ковриков',
        price: 6,
        image: '/assets/11.png',
        category: categories.WashExtra,
        productCode: 'EXTRA-006',
        description: 'Размеры авто: 6р / 6р / 8р',
        rating: 4.5,
        reviewCount: 42,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🧽 ДОП. УСЛУГИ МОЙКИ'
        }
    },
    {
        id: 12,
        title: 'Мойка ковра багажника',
        price: 4,
        image: '/assets/12.png',
        category: categories.WashExtra,
        productCode: 'EXTRA-007',
        description: 'Фиксированная цена: 4р',
        rating: 4.5,
        reviewCount: 27,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🧽 ДОП. УСЛУГИ МОЙКИ'
        }
    },
    {
        id: 13,
        title: 'Такси: снятие / мойка / сушка магнитов',
        price: 4,
        image: '/assets/3.png',
        category: categories.WashExtra,
        productCode: 'EXTRA-008',
        description: 'Фиксированная цена: 4р',
        rating: 4.4,
        reviewCount: 19,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🧽 ДОП. УСЛУГИ МОЙКИ'
        }
    },
    {
        id: 14,
        title: 'Мойка и сушка мотоцикла',
        price: 50,
        image: '/assets/1.png',
        category: categories.WashExtra,
        productCode: 'EXTRA-009',
        description: 'Фиксированная цена: 50р',
        rating: 4.8,
        reviewCount: 31,
        inStock: true,
        isNew: true,
        specs: {
            year: 2026,
            brand: '🧽 ДОП. УСЛУГИ МОЙКИ'
        }
    },
    {
        id: 15,
        title: 'Антидождь (лобовое стекло)',
        price: 30,
        image: '/assets/1.png',
        category: categories.Treatment,
        productCode: 'TREAT-001',
        description: 'Фиксированная цена: 30р',
        rating: 4.7,
        reviewCount: 33,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 16,
        title: 'Антидождь (3 передних стекла)',
        price: 60,
        image: '/assets/24.png',
        category: categories.Treatment,
        productCode: 'TREAT-002',
        description: 'Фиксированная цена: 60р',
        rating: 4.8,
        reviewCount: 28,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 17,
        title: 'Натирание кожи (Complex)',
        price: 6,
        image: '/assets/24.png',
        category: categories.Treatment,
        productCode: 'TREAT-003',
        description: 'Размеры авто: 6р / 7р / 8р',
        rating: 4.6,
        reviewCount: 22,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 18,
        title: 'Натирание кожи (Koch-Chemie)',
        price: 12,
        image: '/assets/1.png',
        category: categories.Treatment,
        productCode: 'TREAT-004',
        description: 'Размеры авто: 12р / 14р / 18р',
        rating: 4.9,
        reviewCount: 18,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 19,
        title: 'Натирание пластика (Complex)',
        price: 6,
        image: '/assets/12.png',
        category: categories.Treatment,
        productCode: 'TREAT-005',
        description: 'Размеры авто: 6р / 7р / 8р',
        rating: 4.6,
        reviewCount: 24,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 20,
        title: 'Натирание пластика (Koch-Chemie)',
        price: 12,
        image: '/assets/12.png',
        category: categories.Treatment,
        productCode: 'TREAT-006',
        description: 'Размеры авто: 12р / 14р / 18р',
        rating: 4.8,
        reviewCount: 16,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 21,
        title: 'Отбеливание дисков (4 шт.)',
        price: 30,
        image: '/assets/11.png',
        category: categories.Treatment,
        productCode: 'TREAT-007',
        description: 'Цена: от 30р',
        rating: 4.7,
        reviewCount: 12,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 22,
        title: 'Чернение резины (4 шт.)',
        price: 6,
        image: '/assets/11.png',
        category: categories.Treatment,
        productCode: 'TREAT-008',
        description: 'Фиксированная цена: 6р',
        rating: 4.6,
        reviewCount: 21,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 23,
        title: 'Мойка подкапотного пространства',
        price: 50,
        image: '/assets/12.png',
        category: categories.Treatment,
        productCode: 'TREAT-009',
        description: 'Фиксированная цена: 50р',
        rating: 4.8,
        reviewCount: 17,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 24,
        title: 'Снятие битума с кузова',
        price: 100,
        image: '/assets/13.png',
        category: categories.Treatment,
        productCode: 'TREAT-010',
        description: 'Цена: от 100р',
        rating: 4.7,
        reviewCount: 9,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 25,
        title: 'Удаление металлических вкраплений',
        price: 100,
        image: '/assets/12.png',
        category: categories.Treatment,
        productCode: 'TREAT-011',
        description: 'Цена: от 100р',
        rating: 4.7,
        reviewCount: 8,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 26,
        title: 'Покрытие кузова твердым воском',
        price: 60,
        image: '/assets/1.png',
        category: categories.Treatment,
        productCode: 'TREAT-012',
        description: 'Цена: от 60р',
        rating: 4.8,
        reviewCount: 13,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 27,
        title: 'Кварцевое покрытие кузова',
        price: 12,
        image: '/assets/3.png',
        category: categories.Treatment,
        productCode: 'TREAT-013',
        description: 'Размеры авто: 12р / 15р / 20р',
        rating: 4.8,
        reviewCount: 14,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 28,
        title: 'Обработка резинок уплотнителя',
        price: 2,
        image: '/assets/13.png',
        category: categories.Treatment,
        productCode: 'TREAT-014',
        description: 'Фиксированная цена: 2р',
        rating: 4.5,
        reviewCount: 11,
        inStock: true,
        specs: {
            year: 2026,
            brand: '✨ ДОПОЛНИТЕЛЬНАЯ ОБРАБОТКА'
        }
    },
    {
        id: 29,
        title: 'Легковые/минивэн: снятие/установка (1 колесо)',
        price: 1.4,
        image: '/assets/12.png',
        category: categories.TireService,
        productCode: 'TIRE-001',
        description: 'R13 1.4р, R14 1.5р, R15 1.6р, R16 1.7р, R17 1.8р, R18 2.0р, R19 2.2р, R20 2.4р, R21 2.6р, R22 2.9р, R23 3.2р',
        rating: 4.8,
        reviewCount: 44,
        inStock: true,
        isHit: true,
        specs: {
            year: 2026,
            brand: '🛞 ШИНОМОНТАЖ (легковые / минивэн)'
        }
    },
    {
        id: 30,
        title: 'Легковые/минивэн: демонтаж/монтаж (1 колесо)',
        price: 1.8,
        image: '/assets/24.png',
        category: categories.TireService,
        productCode: 'TIRE-002',
        description: 'R13 1.8р, R14 2.0р, R15 2.2р, R16 2.4р, R17 2.6р, R18 2.9р, R19 3.2р, R20 3.6р, R21 4.0р, R22 4.5р, R23 5.0р',
        rating: 4.7,
        reviewCount: 36,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🛞 ШИНОМОНТАЖ (легковые / минивэн)'
        }
    },
    {
        id: 31,
        title: 'Легковые/минивэн: балансировка (1 колесо)',
        price: 2.8,
        image: '/assets/11.png',
        category: categories.TireService,
        productCode: 'TIRE-003',
        description: 'R13 2.8р, R14 2.9р, R15 3.0р, R16 3.2р, R17 3.4р, R18 3.7р, R19 4.0р, R20 4.4р, R21 4.8р, R22 5.3р, R23 5.8р',
        rating: 4.8,
        reviewCount: 41,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🛞 ШИНОМОНТАЖ (легковые / минивэн)'
        }
    },
    {
        id: 32,
        title: 'Легковые/минивэн: комплекс 1 и 2 (1 колесо)',
        price: 10.2,
        image: '/assets/12.png',
        category: categories.TireService,
        productCode: 'TIRE-004',
        description: 'Комплекс 1: от 10.2р до 23.2р; Комплекс 2: от 13.2р до 26.2р',
        rating: 4.7,
        reviewCount: 25,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🛞 ШИНОМОНТАЖ (легковые / минивэн)'
        }
    },
    {
        id: 33,
        title: 'Легковые/минивэн: комплекс 1 и 2 (4 колеса)',
        price: 40.8,
        image: '/assets/11.png',
        category: categories.TireService,
        productCode: 'TIRE-005',
        description: 'Комплекс 1: от 40.8р до 92.8р; Комплекс 2: от 52.8р до 104.8р',
        rating: 4.8,
        reviewCount: 29,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🛞 ШИНОМОНТАЖ (легковые / минивэн)'
        }
    },
    {
        id: 34,
        title: 'Джипы/микроавтобусы: базовые операции',
        price: 1.7,
        image: '/assets/24.png',
        category: categories.TireService,
        productCode: 'TIRE-006',
        description: 'Снятие/установка: 1.7р → 3.4р; Демонтаж/монтаж: 2.2р → 5.6р; Балансировка: 3.4р → 6.6р',
        rating: 4.8,
        reviewCount: 18,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🛞 ШИНОМОНТАЖ (легковые / минивэн)'
        }
    },
    {
        id: 35,
        title: 'Джипы/микроавтобусы: комплексы',
        price: 12.2,
        image: '/assets/2.png',
        category: categories.TireService,
        productCode: 'TIRE-007',
        description: '1 колесо: 12.2р → 25.6р; 4 колеса: 48.8р → 114р',
        rating: 4.9,
        reviewCount: 15,
        inStock: true,
        isNew: true,
        specs: {
            year: 2026,
            brand: '🛞 ШИНОМОНТАЖ (легковые / минивэн)'
        }
    },
    {
        id: 36,
        title: 'Шиномонтаж: примечания и условия',
        price: 2,
        image: '/assets/11.png',
        category: categories.TireService,
        productCode: 'TIRE-008',
        description: 'RunFlat и низкий профиль (≤35) — цена ×2. Грузы не включены. Есть хранение шин.',
        rating: 4.6,
        reviewCount: 10,
        inStock: true,
        specs: {
            year: 2026,
            brand: '🛞 ШИНОМОНТАЖ (легковые / минивэн)'
        }
    },
];

export const products: Product[] = rawProducts.map((product) => ({
    ...product,
    specs: {
        ...product.specs,
        brand: normalizeLabel(product.specs.brand),
    },
}));
