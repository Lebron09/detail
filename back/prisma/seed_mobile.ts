import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Cleaning database...');
    
    // Delete in order to respect foreign key constraints
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();
    
    console.log('Database cleaned.');

    console.log('Seeding mobile devices category...');
    
    // Create "Смартфоны" category
    const category = await prisma.category.create({
        data: {
            name: 'Смартфоны',
            image: 'https://placehold.co/100x100/png?text=Phones'
        }
    });

    console.log(`Created category: ${category.name} (ID: ${category.id})`);

    const products = [];

    // --- iPhone 15 Pro Variants ---
    const iphoneColors = [
        { name: 'Black Titanium', image: 'https://content.onliner.by/catalog/device/header/9c168284577803716611357675765725.jpeg' },
        { name: 'Blue Titanium', image: 'https://content.onliner.by/catalog/device/header/08126786650456455670878566675665.jpeg' },
        { name: 'Natural Titanium', image: 'https://content.onliner.by/catalog/device/header/2d69f048710346a78508737521341757.jpeg' },
        { name: 'White Titanium', image: 'https://content.onliner.by/catalog/device/header/84956327891234567890123456789012.jpeg' } // Placeholder for white
    ];
    
    const iphoneStorages = [
        { size: '128 ГБ', priceMod: 0 },
        { size: '256 ГБ', priceMod: 480 },
        { size: '512 ГБ', priceMod: 1100 },
        { size: '1 ТБ', priceMod: 1900 }
    ];

    const basePriceIphone = 3670.00;

    // Helper to track if we've set a main variant for a group
    const mainVariants = new Set<string>();

    for (const color of iphoneColors) {
        for (const storage of iphoneStorages) {
            const price = basePriceIphone + storage.priceMod;
            const productCode = `iphone-15-pro-${storage.size.replace(' ГБ', '').replace(' ТБ', 'tb')}-${color.name.split(' ')[0].toLowerCase()}`;
            const groupId = 'iphone-15-pro';
            
            // Set first one as main
            const isMainVariant = !mainVariants.has(groupId);
            if (isMainVariant) mainVariants.add(groupId);

            products.push({
                title: `Apple iPhone 15 Pro ${storage.size} ${color.name}`,
                price: price,
                oldPrice: price * 1.1, // 10% markup for old price
                discount: 10,
                image: color.image, // Use placeholder if needed: 'https://placehold.co/400x500/png?text=iPhone+15+Pro'
                images: [color.image],
                productCode: productCode,
                groupId: groupId,
                isMainVariant: isMainVariant,
                rating: 4.9,
                reviewCount: Math.floor(Math.random() * 50) + 5,
                inStock: true,
                isHit: true,
                isNew: false,
                specs: {
                    brand: 'Apple',
                    model: 'iPhone 15 Pro',
                    year: 2023,
                    screen: '6.1" OLED (1179x2556), 120 Гц',
                    processor: 'Apple A17 Pro',
                    memory: '8 ГБ',
                    storage: storage.size,
                    color: color.name,
                    camera: '48 Мп + 12 Мп + 12 Мп',
                    battery: '3274 мАч'
                },
                description: 'Apple iPhone 15 Pro — флагманский смартфон 2023 года с титановым корпусом, процессором A17 Pro и улучшенной системой камер.'
            });
        }
    }

    // --- Samsung Galaxy S24 Ultra Variants ---
    const samsungColors = [
        { name: 'Titanium Black', image: 'https://content.onliner.by/catalog/device/header/56789012345678901234567890123456.jpeg' },
        { name: 'Titanium Gray', image: 'https://content.onliner.by/catalog/device/header/56789012345678901234567890123456.jpeg' }, // Using same placeholder for now
        { name: 'Titanium Violet', image: 'https://content.onliner.by/catalog/device/header/56789012345678901234567890123456.jpeg' }
    ];

    const samsungStorages = [
        { size: '256 ГБ', priceMod: 0 },
        { size: '512 ГБ', priceMod: 600 },
        { size: '1 ТБ', priceMod: 1500 }
    ];

    const basePriceSamsung = 4250.00;

    for (const color of samsungColors) {
        for (const storage of samsungStorages) {
            const price = basePriceSamsung + storage.priceMod;
            const productCode = `samsung-s24-ultra-${storage.size.replace(' ГБ', '').replace(' ТБ', 'tb')}-${color.name.split(' ')[1].toLowerCase()}`;
            const groupId = 'samsung-s24-ultra';

            // Set first one as main
            const isMainVariant = !mainVariants.has(groupId);
            if (isMainVariant) mainVariants.add(groupId);

            products.push({
                title: `Samsung Galaxy S24 Ultra 12GB/${storage.size} ${color.name}`,
                price: price,
                oldPrice: price * 1.15,
                discount: 13,
                image: color.image,
                images: [color.image],
                productCode: productCode,
                groupId: groupId,
                isMainVariant: isMainVariant,
                rating: 4.8,
                reviewCount: Math.floor(Math.random() * 30) + 2,
                inStock: true,
                isHit: true,
                isNew: true,
                specs: {
                    brand: 'Samsung',
                    model: 'Galaxy S24 Ultra',
                    year: 2024,
                    screen: '6.8" Dynamic AMOLED 2X (1440x3120), 120 Гц',
                    processor: 'Snapdragon 8 Gen 3',
                    memory: '12 ГБ',
                    storage: storage.size,
                    color: color.name,
                    camera: '200 Мп + 50 Мп + 12 Мп + 10 Мп',
                    battery: '5000 мАч'
                },
                description: 'Samsung Galaxy S24 Ultra — топовый смартфон с поддержкой Galaxy AI, стилусом S Pen и невероятной камерой 200 Мп.'
            });
        }
    }

    // --- Xiaomi Redmi Note 13 Pro (Standalone for contrast) ---
    products.push({
        title: 'Xiaomi Redmi Note 13 Pro 8GB/256GB Midnight Black',
        price: 950.00,
        oldPrice: 1100.00,
        discount: 14,
        image: 'https://content.onliner.by/catalog/device/header/12345678901234567890123456789012.jpeg',
        images: [],
        productCode: 'xiaomi-redmi-note-13-pro-256-black',
        groupId: null,
        isMainVariant: true, // Standalone is always main
        rating: 4.7,
        reviewCount: 45,
        inStock: true,
        isHit: false,
        isNew: true,
        specs: {
            brand: 'Xiaomi',
            model: 'Redmi Note 13 Pro',
            year: 2024,
            screen: '6.67" AMOLED (1080x2400), 120 Гц',
            processor: 'MediaTek Helio G99 Ultra',
            memory: '8 ГБ',
            storage: '256 ГБ',
            color: 'Midnight Black',
            camera: '200 Мп + 8 Мп + 2 Мп',
            battery: '5000 мАч'
        },
        description: 'Xiaomi Redmi Note 13 Pro — отличный среднебюджетный смартфон с камерой 200 Мп и быстрой зарядкой.'
    });

    for (const p of products) {
        await prisma.product.create({
            data: {
                ...p,
                categoryId: category.id
            }
        });
        console.log(`Created product: ${p.title} (Group: ${p.groupId || 'None'})`);
    }

    console.log(`Seeding finished. Total products created: ${products.length}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
