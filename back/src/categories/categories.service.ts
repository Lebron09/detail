import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { Category } from '@prisma/client';
import { Cache } from 'cache-manager';

import { generateSlug } from '../common/utils/slug.util';
import { PrismaService } from '../prisma/prisma.service';

import { CreateCategoryDto } from './dto/create-category.dto';

const CATEGORIES_CACHE_KEY = 'categories:all';
const CATEGORIES_TTL = 30 * 1000; // 30 seconds

interface CategoryWithCount extends Category {
  productCount: number;
  slug: string;
}

@Injectable()
export class CategoriesService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const category = await this.prisma.category.create({ data: createCategoryDto });
    await this.cacheManager.del(CATEGORIES_CACHE_KEY);
    return category;
  }

  async findAll(): Promise<CategoryWithCount[]> {
    const cached = await this.cacheManager.get<CategoryWithCount[]>(CATEGORIES_CACHE_KEY);
    if (cached) return cached;

    const categories = await this.prisma.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
    });

    const result: CategoryWithCount[] = categories.map((category) => ({
      ...category,
      productCount: category._count.products,
      slug: generateSlug(category.name),
    }));

    await this.cacheManager.set(CATEGORIES_CACHE_KEY, result, CATEGORIES_TTL);
    return result;
  }

  findOne(id: number) {
    return this.prisma.category.findUnique({ where: { id } });
  }

  async update(id: number, updateCategoryDto: CreateCategoryDto) {
    const category = await this.prisma.category.update({
      where: { id },
      data: updateCategoryDto,
    });
    await this.cacheManager.del(CATEGORIES_CACHE_KEY);
    return category;
  }

  async remove(id: number) {
    const productCount = await this.prisma.product.count({ where: { categoryId: id } });
    if (productCount > 0) {
      throw new Error(
        `Нельзя удалить категорию: в ней ${productCount} товар(ов). Сначала перенесите или удалите товары.`,
      );
    }
    const category = await this.prisma.category.delete({ where: { id } });
    await this.cacheManager.del(CATEGORIES_CACHE_KEY);
    return category;
  }
}
