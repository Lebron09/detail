const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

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
  const categoryMap = new Map();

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
