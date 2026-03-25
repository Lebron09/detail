#!/usr/bin/env node
/**
 * Находит фотки в DigitalOcean Spaces, которые не привязаны ни к одному товару/категории/промо.
 *
 * Использование:
 *   DO_SPACES_KEY=... DO_SPACES_SECRET=... DO_SPACES_BUCKET=... DATABASE_URL=... node prisma/find-orphan-images.js
 *   ... node prisma/find-orphan-images.js --delete   # удалить найденные сироты
 *
 * Переменные окружения: DO_SPACES_REGION, DO_SPACES_ENDPOINT, DO_SPACES_KEY, DO_SPACES_SECRET, DO_SPACES_BUCKET, DATABASE_URL
 */

const { PrismaClient } = require('@prisma/client');
const { S3Client, ListObjectsV2Command, DeleteObjectCommand } = require('@aws-sdk/client-s3');

const prisma = new PrismaClient();
const DELETE_MODE = process.argv.includes('--delete');

const region = process.env.DO_SPACES_REGION ?? 'fra1';
const endpoint = process.env.DO_SPACES_ENDPOINT ?? `https://${region}.digitaloceanspaces.com`;
const bucket = process.env.DO_SPACES_BUCKET ?? 'xhaos-backups';
const baseUrl = `https://${bucket}.${region}.digitaloceanspaces.com/`;

function urlToKey(url) {
    if (!url || typeof url !== 'string') return null;
    if (!url.includes('digitaloceanspaces.com')) return null;
    try {
        const u = new URL(url);
        const path = u.pathname.startsWith('/') ? u.pathname.slice(1) : u.pathname;
        return path || null;
    } catch {
        return null;
    }
}

async function listAllBucketKeys(s3) {
    const keys = [];
    let continuationToken;
    do {
        const cmd = new ListObjectsV2Command({
            Bucket: bucket,
            ContinuationToken: continuationToken,
        });
        const res = await s3.send(cmd);
        for (const obj of res.Contents ?? []) {
            if (obj.Key) keys.push(obj.Key);
        }
        continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
    } while (continuationToken);
    return keys;
}

async function getReferencedKeysAndStats() {
    const refs = new Set();
    const stats = {
        products: 0,
        productsWithDoImage: 0,
        productsWithDoImages: 0,
        categories: 0,
        categoriesWithDoImage: 0,
        promos: 0,
        promosWithDoImage: 0,
    };

    const products = await prisma.product.findMany({
        select: { image: true, images: true },
    });
    stats.products = products.length;
    for (const p of products) {
        const key = urlToKey(p.image);
        if (key) {
            refs.add(key);
            stats.productsWithDoImage++;
        }
        let hasDoInImages = false;
        for (const img of p.images ?? []) {
            const k = urlToKey(img);
            if (k) {
                refs.add(k);
                hasDoInImages = true;
            }
        }
        if (hasDoInImages) stats.productsWithDoImages++;
    }

    const categories = await prisma.category.findMany({
        select: { image: true },
    });
    stats.categories = categories.length;
    for (const c of categories) {
        const key = urlToKey(c.image);
        if (key) {
            refs.add(key);
            stats.categoriesWithDoImage++;
        }
    }

    const promos = await prisma.promo.findMany({
        select: { image: true },
    });
    stats.promos = promos.length;
    for (const pr of promos) {
        const key = urlToKey(pr.image);
        if (key) {
            refs.add(key);
            stats.promosWithDoImage++;
        }
    }

    return { refs, stats };
}

async function main() {
    const required = ['DO_SPACES_KEY', 'DO_SPACES_SECRET', 'DATABASE_URL'];
    const missing = required.filter((k) => !process.env[k]);
    if (missing.length > 0) {
        console.error('❌ Укажите:', missing.join(', '));
        process.exit(1);
    }

    const s3 = new S3Client({
        endpoint,
        region,
        credentials: {
            accessKeyId: process.env.DO_SPACES_KEY,
            secretAccessKey: process.env.DO_SPACES_SECRET,
        },
        forcePathStyle: false,
    });

    console.log('📂 Сканирование бакета и БД...\n');

    const [bucketKeys, { refs: referencedKeys, stats }] = await Promise.all([
        listAllBucketKeys(s3),
        getReferencedKeysAndStats(),
    ]);

    const orphaned = bucketKeys.filter((k) => !referencedKeys.has(k));

    console.log('─── Статистика БД ───');
    console.log(`Товаров: ${stats.products} (с DO-картинкой: ${stats.productsWithDoImage}, с DO в галерее: ${stats.productsWithDoImages})`);
    console.log(`Категорий: ${stats.categories} (с DO-картинкой: ${stats.categoriesWithDoImage})`);
    console.log(`Промо: ${stats.promos} (с DO-картинкой: ${stats.promosWithDoImage})`);
    console.log('');
    console.log('─── Бакет ───');
    console.log(`Всего объектов в бакете: ${bucketKeys.length}`);
    console.log(`Уникальных картинок привязано (DO): ${referencedKeys.size}`);
    console.log(`Сирот (не привязано): ${orphaned.length}\n`);

    if (orphaned.length === 0) {
        console.log('✅ Сирот нет.');
        return;
    }

    console.log('Сироты (можно удалить):');
    orphaned.forEach((k) => console.log(`  ${baseUrl}${k}`));

    if (DELETE_MODE) {
        console.log(`\n🗑️  Удаление ${orphaned.length} объектов...`);
        let deleted = 0;
        for (const key of orphaned) {
            await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
            deleted++;
            if (deleted % 50 === 0) console.log(`  Удалено ${deleted}/${orphaned.length}...`);
        }
        console.log(`\n✅ Удалено ${deleted} объектов.`);
    } else {
        console.log('\nЗапустите с --delete для удаления.');
    }

    console.log('\n─── Итого ───');
    console.log(`Товаров: ${stats.products} | Категорий: ${stats.categories} | Промо: ${stats.promos}`);
    console.log(`В бакете: ${bucketKeys.length} | Привязано: ${referencedKeys.size} | Сирот: ${orphaned.length}`);
}

main()
    .catch((e) => {
        console.error('❌ Ошибка:', e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
