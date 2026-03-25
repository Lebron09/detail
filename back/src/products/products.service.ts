import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Category, Prisma, Product } from '@prisma/client';
import { Cache } from 'cache-manager';

import { PaginatedResult } from '../common/dto/pagination.dto';
import { generateSlug } from '../common/utils/slug.util';
import { S3Service } from '../files/s3.service';
import { PrismaService } from '../prisma/prisma.service';

import { CreateProductDto } from './dto/create-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductEntity } from './entities/product.entity';

const PLACEHOLDER_IMAGE_URL = 'https://via.placeholder.com/300';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private prisma: PrismaService,
    private s3Service: S3Service,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) { }

  // ---------------------------------------------------------------------------
  // Cache Invalidation
  // ---------------------------------------------------------------------------

  private async clearProductCache() {
    try {
      // Try to get keys from the store if supported (e.g. redis-yet)
      const store = (this.cacheManager as any).store;
      if (store && typeof store.keys === 'function') {
        const keys = await store.keys('/api/products*');
        if (keys && keys.length > 0) {
          // Some stores use mdel, others del
          if (typeof store.mdel === 'function') {
            await store.mdel(...keys);
          } else if (typeof store.del === 'function') {
            // If del accepts array or multiple args
            await Promise.all(keys.map((k: string) => store.del(k)));
          }
          this.logger.log(`Cleared ${keys.length} product cache keys`);
        }
      } else if (store && typeof store.reset === 'function') {
        // Fallback: reset entire cache if we can't be specific
        await store.reset();
        this.logger.log('Reset entire cache (fallback)');
      }
    } catch (error) {
      this.logger.error('Failed to clear product cache', error);
    }
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  /**
   * Upload images that are not yet on DigitalOcean Spaces to S3
   * and return the resulting URL array.
   */
  private async processImages(images: string[]): Promise<string[]> {
    return Promise.all(
      images.map(async (img) => {
        if (
          img &&
          typeof img === 'string' &&
          img.startsWith('http') &&
          !img.includes('digitaloceanspaces.com')
        ) {
          return (await this.s3Service.uploadFromUrl(img)) ?? img;
        }
        return img;
      }),
    );
  }

  /**
   * Resolve the DB category that matches a slug string.
   * First tries exact name match, then slug-based match,
   * then falls back to a name filter (returns empty on the caller side).
   */
  private async resolveCategoryBySlug(slug: string): Promise<Prisma.ProductWhereInput['category']> {
    const exactCategory = await this.prisma.category.findUnique({ where: { name: slug } });
    if (exactCategory) {
      return { id: exactCategory.id };
    }

    const allCategories = await this.prisma.category.findMany();
    const matched = allCategories.find((c: Category) => generateSlug(c.name) === slug);
    if (matched) {
      return { id: matched.id };
    }

    return { name: slug };
  }

  // ---------------------------------------------------------------------------
  // CRUD
  // ---------------------------------------------------------------------------

  async create(createProductDto: CreateProductDto) {
    const { specs, image, images, variants, categoryId, complementaryProductIds, ...rest } = createProductDto;

    const processedImages = images && images.length > 0 ? await this.processImages(images) : [];

    let processedImage = image;
    if (
      processedImage &&
      processedImage.startsWith('http') &&
      !processedImage.includes('digitaloceanspaces.com')
    ) {
      processedImage = (await this.s3Service.uploadFromUrl(processedImage)) ?? processedImage;
    }

    const primaryImage = processedImage ?? processedImages[0] ?? PLACEHOLDER_IMAGE_URL;

    if (rest.zoomosId === '') {
      rest.zoomosId = null;
    }

    const brandFromSpecs = specs && typeof specs === 'object' && !Array.isArray(specs) ? (specs as Record<string, unknown>).brand : undefined;
    const product = await this.prisma.product.create({
      data: {
        ...rest,
        image: primaryImage,
        images: processedImages,
        specs: specs as Prisma.InputJsonValue,
        ...(typeof brandFromSpecs === 'string' && { brand: brandFromSpecs }),
        category: { connect: { id: categoryId } },
        ...(complementaryProductIds && {
          complementaryProducts: {
            connect: complementaryProductIds.map((id) => ({ id: Number(id) })),
          },
        }),
      } as Prisma.ProductCreateInput,
      include: { category: true, complementaryProducts: true },
    });

    await this.clearProductCache();
    return product;
  }

  async findAll(filters: FilterProductDto): Promise<PaginatedResult<ProductEntity>> {
    const {
      categoryId,
      category,
      minPrice,
      maxPrice,
      search,
      isHit,
      isNew,
      onSale,
      inStock,
      brand,
      groupId,
      sortBy,
      sortOrder = 'desc',
      page = 1,
      limit = 20,
    } = filters;

    const where: Prisma.ProductWhereInput = {};

    if (filters.id) {
      if (Array.isArray(filters.id)) {
        where.id = { in: filters.id.map(Number) };
      } else {
        where.id = Number(filters.id);
      }
    }

    if (categoryId) where.categoryId = categoryId;

    if (category) {
      where.category = await this.resolveCategoryBySlug(category);
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = minPrice;
      if (maxPrice) where.price.lte = maxPrice;
    }

    if (isHit !== undefined) where.isHit = isHit;
    if (isNew !== undefined) where.isNew = isNew;
    if (inStock !== undefined) where.inStock = inStock;

    if (onSale) {
      where.OR = [{ discount: { gt: 0 } }, { oldPrice: { not: null } }];
    }

    if (brand) {
      (where as Record<string, unknown>).OR = [
        { brand: brand },
        { specs: { path: ['brand'], equals: brand } },
      ];
    }

    if (groupId) {
      where.groupId = groupId;
    }

    if (filters.specs) {
      let specsObj = filters.specs;
      if (typeof specsObj === 'string') {
        try {
          specsObj = JSON.parse(specsObj);
        } catch {
          /* ignore */
        }
      }

      if (typeof specsObj === 'object') {
        const specConditions: Prisma.ProductWhereInput[] = Object.entries(specsObj)
          .filter(([, value]) => Boolean(value) && (Array.isArray(value) ? value.length > 0 : true))
          .map(([key, value]) => {
            // Pipe-separated string → array (pipe avoids conflict with spec values that contain commas, e.g. "Литиевая, съёмная")
            const values: string[] = Array.isArray(value)
              ? value
              : String(value).includes('|')
                ? String(value)
                  .split('|')
                  .map((v) => v.trim())
                  .filter(Boolean)
                : [String(value)];

            if (values.length === 1) {
              return { specs: { path: [key], equals: values[0] } };
            }
            // Multiple values → OR
            return {
              OR: values.map((v) => ({ specs: { path: [key], equals: v } })),
            };
          });

        if (specConditions.length > 0) {
          if (!where.AND) {
            where.AND = specConditions;
          } else if (Array.isArray(where.AND)) {
            where.AND.push(...specConditions);
          } else {
            where.AND = [where.AND, ...specConditions];
          }
        }
      }
    }

    if (search) {
      // Split into words, filter empty, limit to 5 tokens to avoid abuse
      const words = search.trim().split(/\s+/).filter(Boolean).slice(0, 5);

      // Each word must match title or productCode
      const wordConditions: Prisma.ProductWhereInput[] = words.map((word) => ({
        OR: [
          { title: { contains: word, mode: 'insensitive' } },
          { productCode: { contains: word, mode: 'insensitive' } },
        ],
      }));

      // ALL words must match (AND logic between words, OR logic within each word across fields)
      if (!where.AND) {
        where.AND = wordConditions;
      } else if (Array.isArray(where.AND)) {
        where.AND.push(...wordConditions);
      } else {
        where.AND = [where.AND, ...wordConditions];
      }
    }

    if (!search && !groupId) {
      where.isMainVariant = true;
    }

    const orderBy = (
      sortBy === 'price'
        ? { price: sortOrder }
        : sortBy === 'rating'
          ? { rating: sortOrder }
          : sortBy === 'newest'
            ? { createdAt: sortOrder }
            : sortBy === 'popularity'
              ? { reviewCount: sortOrder }
              : sortBy === 'brand'
                ? { brand: sortOrder }
                : sortBy === 'title'
                  ? { title: sortOrder }
                  : { createdAt: 'desc' }
    ) as Prisma.ProductOrderByWithRelationInput;

    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: { category: true, complementaryProducts: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: data.map((p) => {
        const entity = new ProductEntity(p);
        const brandFromSpecs = typeof p.specs === 'object' && p.specs && !Array.isArray(p.specs) ? (p.specs as Record<string, unknown>).brand : undefined;
        const brandVal = (p as { brand?: string | null }).brand ?? (typeof brandFromSpecs === 'string' ? brandFromSpecs : null);
        entity.brand = brandVal as string | null;
        return entity;
      }),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true, complementaryProducts: true },
    });

    if (!product) return null;

    let variants: Product[] = [];
    const groupId = (product as Product & { groupId?: string | null }).groupId;
    if (groupId) {
      variants = await this.prisma.product.findMany({
        where: { groupId, id: { not: id } },
        include: { category: true },
        orderBy: { price: 'asc' },
      });
      this.logger.log(`Found ${variants.length} variants for product ${id} (group: ${groupId})`);
    }

    return { ...product, variants };
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    const { specs, variants, complementaryProductIds, ...rest } = updateProductDto;
    const data: Prisma.ProductUpdateInput = { ...rest };

    if (specs) {
      data.specs = specs as Prisma.InputJsonValue;
    }

    if (data.zoomosId === '') {
      data.zoomosId = null;
    }

    if (specs && typeof specs === 'object' && !Array.isArray(specs)) {
      const b = (specs as Record<string, unknown>).brand;
      (data as Record<string, unknown>).brand = typeof b === 'string' ? b : null;
    }

    if (rest.images !== undefined) {
      const processedImages =
        rest.images && rest.images.length > 0 ? await this.processImages(rest.images) : rest.images;

      data.images = processedImages;
      data.image = processedImages?.length ? processedImages[0] : PLACEHOLDER_IMAGE_URL;
      (data as any).watermarkProcessedAt = null;
    }

    if (rest.watermarkProcessedAt !== undefined) {
      (data as any).watermarkProcessedAt = rest.watermarkProcessedAt;
    }

    if (complementaryProductIds !== undefined) {
      data.complementaryProducts = {
        set: (complementaryProductIds || []).map((pid) => ({ id: Number(pid) })),
      };
    }

    const product = await this.prisma.product.update({
      where: { id },
      data,
      include: { category: true, complementaryProducts: true },
    });

    await this.clearProductCache();
    return product;
  }

  async remove(id: number) {
    const product = await this.prisma.product.delete({
      where: { id },
      include: { category: true, complementaryProducts: true },
    });

    await this.clearProductCache();
    return product;
  }

  // ---------------------------------------------------------------------------
  // Lookup helpers (used by parser / zoomos)
  // ---------------------------------------------------------------------------

  async findOneByProductCode(productCode: string) {
    return this.prisma.product.findUnique({
      where: { productCode },
      include: { category: true },
    });
  }

  async findManyByProductCodes(productCodes: string[]) {
    return this.prisma.product.findMany({
      where: { productCode: { in: productCodes } },
      select: { productCode: true, groupId: true, isMainVariant: true },
    });
  }

  async findManyByGroupId(groupId: string) {
    return this.prisma.product.findMany({
      where: { groupId },
      include: { category: true },
    });
  }

  async upsertByProductCode(productCode: string, data: Prisma.ProductCreateInput) {
    const product = await this.prisma.product.upsert({
      where: { productCode },
      update: data,
      create: data,
      include: { category: true },
    });

    // Clear cache as this is likely used by parser/import
    // We might want to optimize this to not clear on every single upsert if batch processing,
    // but for correctness, let's clear it.
    await this.clearProductCache();

    return product;
  }

  async listForSelect(opts?: {
    search?: string;
    categoryId?: number;
    limit?: number;
  }): Promise<{ id: number; title: string; productCode: string; image?: string; categoryName?: string }[]> {
    const limit = opts?.limit ?? 50;
    const where: Prisma.ProductWhereInput = { isMainVariant: true };

    if (opts?.categoryId) where.categoryId = opts.categoryId;

    if (opts?.search?.trim()) {
      const q = opts.search.trim();
      const numId = parseInt(q.replace(/^#/, ''), 10);
      if (!isNaN(numId)) {
        where.OR = [
          { id: numId },
          { title: { contains: q, mode: 'insensitive' } },
          { productCode: { contains: q, mode: 'insensitive' } },
        ];
      } else {
        where.OR = [
          { title: { contains: q, mode: 'insensitive' } },
          { productCode: { contains: q, mode: 'insensitive' } },
        ];
      }
    }

    return this.prisma.product.findMany({
      where,
      select: { id: true, title: true, productCode: true, image: true, category: { select: { name: true } } },
      orderBy: { id: 'desc' },
      take: limit,
    }).then((rows) =>
      rows.map((r) => ({
        id: r.id,
        title: r.title,
        productCode: r.productCode,
        image: r.image ?? undefined,
        categoryName: (r.category as { name?: string })?.name,
      })),
    );
  }

  async getBrands(): Promise<string[]> {
    const result = await this.prisma.product.findMany({
      where: { brand: { not: null } } as Prisma.ProductWhereInput,
      select: { brand: true } as Prisma.ProductSelect,
      distinct: ['brand'] as unknown as Prisma.ProductScalarFieldEnum[],
    });
    return result
      .map((p) => (p as unknown as { brand: string | null }).brand)
      .filter((b): b is string => Boolean(b?.trim()))
      .sort((a, b) => a.localeCompare(b, 'ru'));
  }

  // ---------------------------------------------------------------------------
  // Filters (catalog sidebar)
  // ---------------------------------------------------------------------------

  async getFilters(categoryId?: number, categorySlug?: string) {
    const where: Prisma.ProductWhereInput = { isMainVariant: true };

    if (categoryId) where.categoryId = categoryId;
    if (categorySlug) {
      where.category = await this.resolveCategoryBySlug(categorySlug);
    }

    const priceAgg = await this.prisma.product.aggregate({
      _min: { price: true },
      _max: { price: true },
      where,
    });

    const products = await this.prisma.product.findMany({
      where,
      select: { specs: true },
      take: 1000,
    });

    const brandsMap = new Map<string, number>();
    const specsMap = new Map<string, Set<string>>();

    const SKIP_SPEC_KEYS = new Set([
      'description',
      'image',
      'images',
      'price',
      'title',
      'productcode',
      'artikul',
      'code',
    ]);

    products.forEach((p) => {
      if (!p.specs || typeof p.specs !== 'object') return;

      Object.entries(p.specs as Record<string, unknown>).forEach(([key, value]) => {
        if (!value) return;
        const strValue = String(value).trim();
        if (!strValue) return;

        const lowerKey = key.toLowerCase();

        if (lowerKey === 'brand' || lowerKey === 'бренд' || lowerKey === 'manufacturer') {
          brandsMap.set(strValue, (brandsMap.get(strValue) ?? 0) + 1);
          return;
        }

        if (SKIP_SPEC_KEYS.has(lowerKey)) return;

        if (!specsMap.has(key)) specsMap.set(key, new Set());
        specsMap.get(key)!.add(strValue);
      });
    });

    const brands = Array.from(brandsMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const specs = Array.from(specsMap.entries())
      .map(([key, valuesSet]) => ({
        key,
        label: key.charAt(0).toUpperCase() + key.slice(1),
        values: Array.from(valuesSet).sort(),
      }))
      .filter((s) => s.values.length > 1);

    return {
      minPrice: Number(priceAgg._min.price) || 0,
      maxPrice: Number(priceAgg._max.price) || 10000,
      brands,
      specs,
    };
  }
}
