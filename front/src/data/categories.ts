import { Tractor, Cog, Bike, Wrench, Truck, Smartphone, Tv, Laptop, Coffee, Tablet, Monitor, Microwave, Car } from 'lucide-react';

export const categories = [
    {
        id: 'motoblocks',
        label: 'Мотоблоки и культиваторы',
        href: '/catalog/motoblocks',
        icon: Cog,
        featured: [
            { label: 'Мотоблоки МТЗ', href: '/catalog/motoblocks?search=МТЗ' },
            { label: 'Shtenli', href: '/catalog/motoblocks?search=Shtenli' },
            { label: 'Profi', href: '/catalog/motoblocks?search=Profi' },
        ],
        subcategories: [
            { label: 'Бензиновые', href: '/catalog/motoblocks?search=бензиновый' },
            { label: 'Дизельные', href: '/catalog/motoblocks?search=дизельный' },
            { label: 'С валом отбора мощности (ВОМ)', href: '/catalog/motoblocks?search=ВОМ' },
        ]
    },
    {
        id: 'smartphones',
        label: 'Смартфоны',
        href: '/catalog/smartphones',
        icon: Smartphone,
        featured: [
            { label: 'iPhone', href: '/catalog/smartphones?search=apple' },
            { label: 'Samsung', href: '/catalog/smartphones?search=samsung' },
            { label: 'Xiaomi', href: '/catalog/smartphones?search=xiaomi' },
        ],
        subcategories: [
            { label: 'Флагманы', href: '/catalog/smartphones?search=pro' },
            { label: 'Бюджетные', href: '/catalog/smartphones?search=lite' },
            { label: 'Планшеты', href: '/catalog/tablets' },
        ]
    },
    {
        id: 'tv',
        label: 'Телевизоры',
        href: '/catalog/tv',
        icon: Tv,
        featured: [
            { label: 'Samsung', href: '/catalog/tv?search=samsung' },
            { label: 'LG', href: '/catalog/tv?search=lg' },
            { label: 'Xiaomi', href: '/catalog/tv?search=xiaomi' },
        ],
        subcategories: [
            { label: 'OLED', href: '/catalog/tv?search=OLED' },
            { label: 'QLED', href: '/catalog/tv?search=QLED' },
            { label: 'Smart TV', href: '/catalog/tv?search=smart' },
        ]
    },
    {
        id: 'minitractors',
        label: 'Минитракторы',
        href: '/catalog/minitractors',
        icon: Tractor,
        featured: [
            { label: 'МТЗ', href: '/catalog/minitractors?search=МТЗ' },
            { label: 'Кентавр', href: '/catalog/minitractors?search=Кентавр' },
            { label: 'Rossel', href: '/catalog/minitractors?search=Rossel' },
        ],
        subcategories: [
            { label: 'С кабиной', href: '/catalog/minitractors?search=кабина' },
            { label: 'Без кабины', href: '/catalog/minitractors?search=без кабины' },
            { label: 'С полным приводом 4х4', href: '/catalog/minitractors?search=4x4' },
        ]
    },
    {
        id: 'laptops',
        label: 'Ноутбуки',
        href: '/catalog/laptops',
        icon: Laptop,
        featured: [
            { label: 'MacBook', href: '/catalog/laptops?search=apple' },
            { label: 'Игровые (Gaming)', href: '/catalog/laptops?search=gaming' },
        ],
        subcategories: [
            { label: 'Для работы', href: '/catalog/laptops?search=office' },
            { label: 'Для учебы', href: '/catalog/laptops?search=студент' },
            { label: 'Мониторы', href: '/catalog/monitors' },
        ]
    },
    {
        id: 'coffee-machines',
        label: 'Кофемашины',
        href: '/catalog/coffee-machines',
        icon: Coffee,
        featured: [
            { label: 'DeLonghi', href: '/catalog/coffee-machines?search=delonghi' },
            { label: 'Philips', href: '/catalog/coffee-machines?search=philips' },
        ],
        subcategories: [
            { label: 'Автоматические', href: '/catalog/coffee-machines?search=автоматическая' },
            { label: 'Рожковые', href: '/catalog/coffee-machines?search=рожковая' },
        ]
    },
    {
        id: 'monitors',
        label: 'Мониторы',
        href: '/catalog/monitors',
        icon: Monitor,
        featured: [
            { label: 'Игровые', href: '/catalog/monitors?search=gaming' },
            { label: 'Для офиса', href: '/catalog/monitors?search=office' },
        ],
        subcategories: [
            { label: '144Hz+', href: '/catalog/monitors?search=144' },
            { label: '4K UHD', href: '/catalog/monitors?search=4k' },
        ]
    },
    {
        id: 'tablets',
        label: 'Планшеты',
        href: '/catalog/tablets',
        icon: Tablet,
        featured: [
            { label: 'iPad', href: '/catalog/tablets?search=ipad' },
            { label: 'Samsung Galaxy Tab', href: '/catalog/tablets?search=samsung' },
        ],
        subcategories: [
            { label: 'Для работы', href: '/catalog/tablets?search=pro' },
            { label: 'Для учебы', href: '/catalog/tablets?search=lite' },
        ]
    },
    {
        id: 'air-fryers',
        label: 'Аэрогрили и аэрофритюрницы',
        href: '/catalog/air-fryers',
        icon: Microwave,
        featured: [
            { label: 'Xiaomi', href: '/catalog/air-fryers?search=xiaomi' },
            { label: 'Tefal', href: '/catalog/air-fryers?search=tefal' },
        ],
        subcategories: [
            { label: 'С умным управлением', href: '/catalog/air-fryers?search=smart' },
            { label: 'Большого объема', href: '/catalog/air-fryers?search=max' },
        ]
    },
    {
        id: 'electric-transport',
        label: 'Электротранспорт',
        href: '/catalog/electric-transport',
        icon: Car,
        featured: [
            { label: 'Электросамокаты', href: '/catalog/electric-transport?search=scooter' },
            { label: 'Электровелосипеды', href: '/catalog/electric-transport?search=bike' },
        ],
        subcategories: [
            { label: 'Kugoo', href: '/catalog/electric-transport?search=kugoo' },
            { label: 'Minako', href: '/catalog/electric-transport?search=minako' },
        ]
    }
];
