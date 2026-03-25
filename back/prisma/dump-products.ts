import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting dump...');

  // 1. Dump Categories
  const categories = await prisma.category.findMany();
  console.log(`Found ${categories.length} categories`);

  // 2. Dump Products with Category info
  const products = await prisma.product.findMany({
    include: {
      category: true,
    },
  });
  console.log(`Found ${products.length} products`);

  // Prepare data for dump
  // We want to store category name with product to link them back easily
  const dumpData = {
    categories: categories.map((c) => ({
      name: c.name,
      image: c.image,
    })),
    products: products.map((p) => {
      const { id, categoryId, category, createdAt, updatedAt, ...rest } = p;
      return {
        ...rest,
        categoryName: category.name,
      };
    }),
    timestamp: new Date().toISOString(),
  };

  const dumpPath = path.join(__dirname, 'products-dump.json');
  fs.writeFileSync(dumpPath, JSON.stringify(dumpData, null, 2));

  console.log(`Dump saved to ${dumpPath}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
