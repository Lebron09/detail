import { Test, TestingModule } from '@nestjs/testing';
import { Decimal } from '@prisma/client/runtime/library';

import { S3Service } from '../files/s3.service';
import { PrismaService } from '../prisma/prisma.service';

import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;

  const mockProduct = {
    id: 1,
    title: 'iPhone 15',
    price: new Decimal(1299),
    oldPrice: null,
    discount: null,
    image: 'https://example.com/image.jpg',
    images: ['https://example.com/image.jpg'],
    productCode: 'iphone-15',
    slug: 'iphone-15',
    description: 'A great phone',
    specs: { ram: '8GB', storage: '128GB' },
    rating: new Decimal(4.8),
    reviewCount: 100,
    inStock: true,
    isHit: true,
    isNew: false,
    zoomosId: null,
    groupId: null,
    isMainVariant: true,
    categoryId: 1,
    category: { id: 1, name: 'Смартфоны' },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPrismaService = {
    product: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    category: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
  };

  const mockS3Service = {
    uploadFromUrl: jest.fn(),
    uploadFile: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: S3Service, useValue: mockS3Service },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should return a product by id', async () => {
      mockPrismaService.product.findUnique.mockResolvedValue(mockProduct);

      const result = await service.findOne(1);

      expect(result).toEqual(
        expect.objectContaining({
          id: mockProduct.id,
          title: mockProduct.title,
          price: mockProduct.price,
        }),
      );
      expect(mockPrismaService.product.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: expect.any(Object),
      });
    });

    it('should return null if product not found', async () => {
      mockPrismaService.product.findUnique.mockResolvedValue(null);

      const result = await service.findOne(999);

      expect(result).toBeNull();
    });
  });

  describe('remove', () => {
    it('should delete a product by id', async () => {
      mockPrismaService.product.delete.mockResolvedValue(mockProduct);

      await service.remove(1);

      expect(mockPrismaService.product.delete).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 1 } }),
      );
    });
  });

  describe('findOneByProductCode', () => {
    it('should find product by product code', async () => {
      mockPrismaService.product.findUnique.mockResolvedValue(mockProduct);

      const result = await service.findOneByProductCode('iphone-15');
      expect(result).toEqual(mockProduct);
    });
  });
});
