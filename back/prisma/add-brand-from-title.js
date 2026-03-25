#!/usr/bin/env node
/**
 * Добавляет бренд в specs на основе названия товара, если бренд отсутствует.
 *
 * Использование:
 *   DATABASE_URL="postgresql://..." node prisma/add-brand-from-title.js          # выполнить
 *   DATABASE_URL="postgresql://..." node prisma/add-brand-from-title.js --dry-run # только показать
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const BRANDS = [
    "De'Longhi", "DeLonghi", "CityCoco", "Blackview", "Storm", "BEGiMOT", "Kitfort", "Centek",
    "Deerma", "Dreame", "Hisense", "Infinix", "Samsung", "Xiaomi", "Honor", "Realme",
    "Lenovo", "Chuwi", "Philips", "Apple", "Poco", "Яндекс", "LG", "ASUS", "Acer",
    "AMD", "Intel", "МТЗ", "Smart8", "Tefal", "Tsunami", "Brayer", "Беларус",
].sort((a, b) => b.length - a.length);

const CANONICAL = { "De'Longhi": "DeLonghi" };

const BRAND_KEY = 'brand';
const DRY_RUN = process.argv.includes('--dry-run');

function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractBrandFromTitle(title) {
    if (!title || typeof title !== 'string') return null;
    const t = title;
    for (const brand of BRANDS) {
        const re = new RegExp(`(?:^|[^\\p{L}0-9])${escapeRegex(brand)}(?:[^\\p{L}0-9]|$)`, 'iu');
        if (re.test(t)) return CANONICAL[brand] ?? brand;
    }
    return null;
}

async function main() {
    if (!process.env.DATABASE_URL) {
        console.error('❌ Укажите DATABASE_URL');
        process.exit(1);
    }

    console.log(DRY_RUN ? '🔍 Режим --dry-run: изменения не применяются\n' : '🏷️  Добавление бренда в specs из названия...\n');

    const products = await prisma.product.findMany({
        select: { id: true, productCode: true, title: true, specs: true },
    });

    const toUpdate = [];
    const noBrand = [];
    for (const p of products) {
        const specs = p.specs;
        if (!specs || typeof specs !== 'object' || Array.isArray(specs)) {
            noBrand.push(p);
            continue;
        }
        const hasBrand = Object.prototype.hasOwnProperty.call(specs, BRAND_KEY) &&
            specs[BRAND_KEY] != null && String(specs[BRAND_KEY]).trim() !== '';
        if (hasBrand) continue;

        const brand = extractBrandFromTitle(p.title);
        if (brand) {
            toUpdate.push({ ...p, detectedBrand: brand });
        } else {
            noBrand.push(p);
        }
    }

    console.log(`Товаров без бренда: ${toUpdate.length + noBrand.length}`);
    console.log(`  — бренд определён по названию: ${toUpdate.length}`);
    console.log(`  — бренд не найден: ${noBrand.length}\n`);

    if (noBrand.length > 0) {
        console.log('Товары без найденного бренда:');
        noBrand.forEach((p) => {
            console.log(`  [${p.id}] ${p.productCode}: "${p.title}"`);
        });
        console.log('');
    }

    if (toUpdate.length === 0) {
        console.log('✅ Нет товаров для обновления.');
        return;
    }

    if (DRY_RUN) {
        console.log('Будут обновлены:');
        toUpdate.slice(0, 15).forEach((p) => {
            console.log(`  [${p.id}] ${p.productCode}: "${p.title}" → ${p.detectedBrand}`);
        });
        if (toUpdate.length > 15) {
            console.log(`  ... и ещё ${toUpdate.length - 15} товаров`);
        }
        console.log(`\nЗапустите без --dry-run для применения.`);
        return;
    }

    let updated = 0;
    for (const p of toUpdate) {
        const specs = { ...p.specs };
        specs[BRAND_KEY] = p.detectedBrand;
        await prisma.product.update({
            where: { id: p.id },
            data: { specs, brand: p.detectedBrand },
        });
        updated++;
        if (updated % 50 === 0) {
            console.log(`  Обновлено ${updated}/${toUpdate.length}...`);
        }
    }

    console.log(`\n✅ Добавлен бренд у ${updated} товаров.`);
}

main()
    .catch((e) => {
        console.error('❌ Ошибка:', e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
