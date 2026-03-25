import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const products = [
    {
        title: 'Телевизор Витязь 50LU1230',
        price: 2319.99,
        oldPrice: 2900.99,
        discount: 20,
        image: '/assets/tv-image.png',
        categoryName: 'Телевизоры', // Mapped from 'TV'
        productCode: '277806',
        rating: 4.8,
        reviewCount: 47,
        inStock: true,
        isHit: true,
        isNew: false,
        specs: {
            diagonal: '50"',
            resolution: '3840x2160 (4K UHD)',
            smartTv: true,
            year: 2024,
            brand: 'Витязь'
        }
    },
    {
        title: 'Телевизор Samsung UE43AU7170',
        price: 1519.99,
        oldPrice: 1899.99,
        discount: 20,
        image: '/assets/card-tv.png',
        categoryName: 'Телевизоры', // Mapped from 'TV'
        productCode: '284521',
        rating: 4.9,
        reviewCount: 128,
        inStock: true,
        isHit: false,
        isNew: false,
        specs: {
            diagonal: '43"',
            resolution: '3840x2160 (4K UHD)',
            smartTv: true,
            year: 2024,
            brand: 'Samsung'
        }
    },
    {
        title: 'Ноутбук Lenovo IdeaPad 3',
        price: 2799.99,
        oldPrice: 3499.99,
        discount: 20,
        image: '/assets/laptop-image.png',
        categoryName: 'Ноутбуки', // Mapped from 'Laptop'
        productCode: '291456',
        rating: 4.6,
        reviewCount: 89,
        inStock: true,
        isHit: false,
        isNew: true,
        specs: {
            diagonal: '15.6"',
            resolution: '1920x1080 (Full HD)',
            year: 2024,
            brand: 'Lenovo',
            weight: '1.8 кг',
            processor: 'Intel Core i5-1235U',
            memory: '16 GB'
        }
    },
    {
        title: 'Стиральная машина LG F2V5HS0W',
        price: 1759.99,
        oldPrice: 2199.99,
        discount: 20,
        image: '/assets/washing-machine.png',
        categoryName: 'Бытовая техника', // Mapped from 'Appliance'
        productCode: '267891',
        rating: 4.7,
        reviewCount: 203,
        inStock: true,
        isHit: true,
        isNew: false,
        specs: {
            year: 2024,
            brand: 'LG',
            weight: '7 кг',
            warranty: '2 года'
        }
    },
    {
        title: 'Холодильник Samsung RB34T600',
        price: 2079.99,
        oldPrice: 2599.99,
        discount: 20,
        image: '/assets/fridge-image.png',
        categoryName: 'Бытовая техника', // Mapped from 'Appliance'
        productCode: '254783',
        rating: 4.5,
        reviewCount: 67,
        inStock: true,
        isHit: false,
        isNew: false,
        specs: {
            year: 2024,
            brand: 'Samsung',
            color: 'Серебристый',
            warranty: '2 года'
        }
    },
    {
        title: 'Смартфон Xiaomi Redmi Note 13',
        price: 719.99,
        oldPrice: 899.99,
        discount: 20,
        image: '/assets/products/xiaomi-redmi-note-13-black.png',
        categoryName: 'Смартфоны', // Mapped from 'Phone'
        productCode: '298412',
        rating: 4.8,
        reviewCount: 312,
        inStock: true,
        isHit: false,
        isNew: true,
        specs: {
            diagonal: '6.67"',
            resolution: '2400x1080 (Full HD+)',
            year: 2024,
            brand: 'Xiaomi',
            color: 'Черный',
            memory: '256 GB',
            nfc: true
        }
    },
    {
        title: 'iPhone 15 Pro Max 256GB',
        price: 4999.99,
        oldPrice: null,
        discount: null,
        image: '/assets/products/iphone-15-pro-titanium.png',
        categoryName: 'Смартфоны', // Mapped from 'Phone'
        productCode: '301245',
        rating: 5.0,
        reviewCount: 89,
        inStock: false,
        isHit: true,
        isNew: false,
        specs: {
            diagonal: '6.7"',
            resolution: '2796x1290 (Super Retina XDR)',
            year: 2024,
            brand: 'Apple',
            color: 'Титановый',
            memory: '256 GB',
            nfc: true
        }
    },
    {
        title: 'Телевизор LG OLED55C3',
        price: 4299.99,
        oldPrice: 5499.99,
        discount: 22,
        image: '/assets/tv-image.png',
        categoryName: 'Телевизоры', // Mapped from 'TV'
        productCode: '289301',
        rating: 4.9,
        reviewCount: 156,
        inStock: true,
        isHit: true,
        isNew: false,
        specs: {
            diagonal: '55"',
            resolution: '3840x2160 (4K UHD)',
            smartTv: true,
            year: 2024,
            brand: 'LG'
        }
    },
];

const categories = [
    { name: 'Мотоблоки и культиваторы' },
    { name: 'Смартфоны' },
    { name: 'Телевизоры' },
    { name: 'Минитракторы' },
    { name: 'Ноутбуки' },
    { name: 'Кофемашины' },
    { name: 'Мониторы' },
    { name: 'Планшеты' },
    { name: 'Аэрогрили и аэрофритюрницы' },
    { name: 'Электротранспорт' },
    { name: 'Бытовая техника' },
];

async function main() {
    console.log('Start seeding ...');

    // Create Categories
    for (const cat of categories) {
        await prisma.category.upsert({
            where: { name: cat.name },
            update: {},
            create: { name: cat.name },
        });
    }

    const dbCategories = await prisma.category.findMany();
    const categoryMap = new Map(dbCategories.map(c => [c.name, c.id]));

    // Create Products
    for (const p of products as any[]) {
        const categoryId = categoryMap.get(p.categoryName);
        if (!categoryId) {
            console.warn(`Category ${p.categoryName} not found for product ${p.title}`);
            continue;
        }

        const { categoryName, id, ...productData } = p;

        await prisma.product.upsert({
            where: { productCode: p.productCode },
            update: {
                ...productData,
                categoryId,
            },
            create: {
                ...productData,
                categoryId,
            },
        });
    }

    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
