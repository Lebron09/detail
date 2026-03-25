import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ShopmanagerService {
  private readonly logger = new Logger(ShopmanagerService.name);

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  async sync(body: any, smKey: string) {
    // В документации ключ передаётся как 'SMKey'
    const expectedKey = this.configService.get<string>('SHOPMANAGER_API_KEY') || 'ynbEfUNbg9LgeuLc';
    
    if (smKey !== expectedKey) {
      this.logger.warn(`Unauthorized access attempt with key: ${smKey}`);
      return { status: 100 }; // 100 = STATUS_UNAUTORIZED
    }

    try {
      if (body.action === 'export_categories') {
        return await this.exportCategories();
      }
      
      if (body.action === 'export_products') {
        const limit = body.limit ? parseInt(body.limit, 10) : 100;
        const offset = body.offset ? parseInt(body.offset, 10) : 0;
        return await this.exportProducts(limit, offset);
      }

      // Если ShopManager вызывает скрипт для обновления цены и наличия (push модель)
      if (body.products && Array.isArray(body.products)) {
        return await this.updateProducts(body.products);
      }

      return { status: 101, message: 'Unknown action' }; // 101 = STATUS_ERROR
    } catch (error) {
      this.logger.error(`Error during ShopManager sync: ${(error as Error).message}`, (error as Error).stack);
      return { status: 101 };
    }
  }

  private async exportCategories() {
    const categories = await this.prisma.category.findMany();
    return {
      status: 0,
      categories: categories.map((c: any) => ({
        id: c.id.toString(),
        parent_id: '0', // У нас нет подкатегорий (плоская структура), поэтому 0
        name: c.name,
      })),
    };
  }

  private async exportProducts(limit: number, offset: number) {
    const products = await this.prisma.product.findMany({
      skip: offset,
      take: limit,
      include: { category: true },
      // Выгружаем все товары, включая модификации (варианты), 
      // так как каждая модификация - это отдельный товар со своим уникальным ID
    });

    return {
      status: 0,
      products: products.map((p: any) => ({
        id: p.id.toString(),
        categoriesIds: [p.categoryId],
        manufacturer: p.brand || '',
        name: p.title,
        sku: p.productCode,
        url: `https://technohaos.by/catalog/${p.id}`,
        price: Number(p.price).toFixed(2),
        quantity: p.inStock ? '100' : '0', // ShopManager ожидает строку с количеством
      })),
    };
  }

  private async updateProducts(products: any[]) {
    let updateCount = 0;
    let skipCount = 0;
    let errorCount = 0;

    for (const p of products) {
      try {
        const productId = parseInt(p.id, 10);
        if (isNaN(productId)) {
          errorCount++;
          continue;
        }

        const existing = await this.prisma.product.findUnique({
          where: { id: productId },
          select: { price: true, inStock: true },
        });

        if (!existing) {
          errorCount++;
          continue;
        }

        const newPrice = parseFloat(p.price);
        const newInStock = p.inStock === 1;

        if (Number(existing.price) !== newPrice || existing.inStock !== newInStock) {
          await this.prisma.product.update({
            where: { id: productId },
            data: {
              price: newPrice,
              inStock: newInStock,
            },
          });
          updateCount++;
        } else {
          skipCount++;
        }
      } catch (err) {
        errorCount++;
      }
    }

    return {
      status: 0,
      updateCount,
      skipCount,
      errorCount,
    };
  }
}
