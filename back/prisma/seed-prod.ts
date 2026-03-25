import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  const dumpPath = path.join(__dirname, 'products-dump.json');
  if (!fs.existsSync(dumpPath)) {
    console.error(`Dump file not found at ${dumpPath}`);
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(dumpPath, 'utf-8'));
  console.log(`Loaded ${data.categories.length} categories and ${data.products.length} products from dump.`);

  // 1. Seed Categories
  console.log('Seeding categories...');
  const categoryMap = new Map<string, number>();

  for (const cat of data.categories) {
    const created = await prisma.category.upsert({
      where: { name: cat.name },
      update: { image: cat.image },
      create: { name: cat.name, image: cat.image },
    });
    categoryMap.set(created.name, created.id);
  }

  // 2. Seed Products
  console.log('Seeding products...');
  for (const p of data.products) {
    const categoryId = categoryMap.get(p.categoryName);
    if (!categoryId) {
      console.warn(`Category ${p.categoryName} not found for product ${p.title} (${p.productCode})`);
      continue;
    }

    const { categoryName, ...productData } = p;

    // Remove fields that shouldn't be updated directly if they exist in the dump but not in schema or are auto-generated
    // (e.g. id, createdAt, updatedAt are usually handled by DB, but we might want to keep them if we are migrating)
    // For now, let's let Prisma handle ID and timestamps unless we want to force them.
    // The dump script excluded id, createdAt, updatedAt, so we are good.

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

  console.log('Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
