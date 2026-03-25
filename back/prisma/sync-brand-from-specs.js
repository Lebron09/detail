const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    if (!process.env.DATABASE_URL) {
        console.error('❌ Укажите DATABASE_URL');
        process.exit(1);
    }

    const products = await prisma.product.findMany({
        where: { OR: [{ brand: null }, { brand: '' }] },
        select: { id: true, productCode: true, specs: true },
    });

    const BRAND_KEYS = ['brand', 'Brand', 'Бренд', 'бренд'];
    const toUpdate = products.filter((p) => {
        const specs = p.specs;
        if (!specs || typeof specs !== 'object') return false;
        for (const key of BRAND_KEYS) {
            const b = specs[key];
            if (typeof b === 'string' && b.trim() !== '') return true;
        }
        return false;
    });

    console.log(`Товаров без brand в колонке: ${products.length}`);
    console.log(`С brand в specs (будут обновлены): ${toUpdate.length}\n`);

    const getBrand = (specs) => {
        for (const key of BRAND_KEYS) {
            const b = specs[key];
            if (typeof b === 'string' && b.trim() !== '') return b.trim();
        }
        return null;
    };
    for (const p of toUpdate) {
        const brandVal = getBrand(p.specs);
        if (brandVal) {
            await prisma.product.update({
                where: { id: p.id },
                data: { brand: brandVal },
            });
        }
    }

    console.log(`✅ Обновлено ${toUpdate.length} товаров.`);
}

main()
    .catch((e) => {
        console.error('❌ Ошибка:', e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
