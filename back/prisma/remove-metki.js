
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const METKI_KEY = 'Метки';
const DRY_RUN = process.argv.includes('--dry-run');

async function main() {
    if (!process.env.DATABASE_URL) {
        console.error('❌ Укажите DATABASE_URL');
        process.exit(1);
    }

    console.log(DRY_RUN ? '🔍 Режим --dry-run: изменения не применяются\n' : '🗑️  Удаление меток онлайнера из specs...\n');

    const products = await prisma.product.findMany({
        select: { id: true, productCode: true, title: true, specs: true },
    });

    const toUpdate = products.filter((p) => {
        const specs = p.specs;
        if (!specs || typeof specs !== 'object' || Array.isArray(specs)) return false;
        return Object.prototype.hasOwnProperty.call(specs, METKI_KEY);
    });

    console.log(`Найдено товаров с метками: ${toUpdate.length} из ${products.length}\n`);

    if (toUpdate.length === 0) {
        console.log('✅ Меток в БД нет.');
        return;
    }

    if (DRY_RUN) {
        toUpdate.slice(0, 10).forEach((p) => {
            const val = p.specs[METKI_KEY];
            console.log(`  [${p.id}] ${p.productCode}: "${val}"`);
        });
        if (toUpdate.length > 10) {
            console.log(`  ... и ещё ${toUpdate.length - 10} товаров`);
        }
        console.log(`\nЗапустите без --dry-run для удаления.`);
        return;
    }

    let updated = 0;
    for (const p of toUpdate) {
        const specs = { ...p.specs };
        delete specs[METKI_KEY];
        await prisma.product.update({
            where: { id: p.id },
            data: { specs },
        });
        updated++;
        if (updated % 50 === 0) {
            console.log(`  Обновлено ${updated}/${toUpdate.length}...`);
        }
    }

    console.log(`\n✅ Удалено меток у ${updated} товаров.`);
}

main()
    .catch((e) => {
        console.error('❌ Ошибка:', e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
