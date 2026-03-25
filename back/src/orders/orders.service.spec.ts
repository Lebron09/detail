import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Decimal } from '@prisma/client/runtime/library';

import { EmailService } from '../email/email.service';
import { PrismaService } from '../prisma/prisma.service';

import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let prismaService: {
    product: { findMany: jest.Mock };
    order: { create: jest.Mock; findMany: jest.Mock };
  };
  let emailService: { queueOrderConfirmation: jest.Mock };

  const mockProduct = {
    id: 1,
    title: 'Test Product',
    price: new Decimal(100),
    oldPrice: null,
    discount: null,
    image: 'https://example.com/image.jpg',
    productCode: 'TEST-001',
    rating: new Decimal(4.5),
    reviewCount: 10,
    inStock: true,
    isHit: false,
    isNew: true,
    specs: {},
    categoryId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    name: 'Test User',
  };

  const mockOrder = {
    id: 1,
    userId: 1,
    status: 'PENDING' as const,
    total: new Decimal(200),
    createdAt: new Date(),
    updatedAt: new Date(),
    user: mockUser,
    items: [
      {
        id: 1,
        orderId: 1,
        productId: 1,
        quantity: 2,
        price: new Decimal(100),
        product: mockProduct,
      },
    ],
  };

  beforeEach(async () => {
    const mockPrismaService = {
      product: {
        findMany: jest.fn(),
      },
      order: {
        create: jest.fn(),
        findMany: jest.fn(),
      },
    };

    const mockEmailService = {
      queueOrderConfirmation: jest.fn().mockResolvedValue(undefined),
    };

    const mockAmocrmQueue = {
      add: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: EmailService, useValue: mockEmailService },
        { provide: 'BullQueue_amocrm', useValue: mockAmocrmQueue },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    prismaService = module.get(PrismaService);
    emailService = module.get(EmailService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create an order with correct total', async () => {
      prismaService.product.findMany.mockResolvedValue([mockProduct]);
      prismaService.order.create.mockResolvedValue(mockOrder);

      const createOrderDto = {
        items: [{ productId: 1, quantity: 2 }],
      };

      const result = await service.create(1, createOrderDto);

      expect(result).toEqual(mockOrder);
      expect(prismaService.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 1,
            total: 200, // 100 * 2
          }),
        }),
      );
    });

    it('should throw NotFoundException if product not found', async () => {
      prismaService.product.findMany.mockResolvedValue([]);

      const createOrderDto = {
        items: [{ productId: 999, quantity: 1 }],
      };

      await expect(service.create(1, createOrderDto)).rejects.toThrow(NotFoundException);
    });

    it('should calculate total correctly for multiple products', async () => {
      const product1 = { ...mockProduct, id: 1, price: new Decimal(50) };
      const product2 = { ...mockProduct, id: 2, price: new Decimal(75) };
      prismaService.product.findMany.mockResolvedValue([product1, product2]);
      prismaService.order.create.mockResolvedValue(mockOrder);

      const createOrderDto = {
        items: [
          { productId: 1, quantity: 2 }, // 50 * 2 = 100
          { productId: 2, quantity: 3 }, // 75 * 3 = 225
        ],
      };

      await service.create(1, createOrderDto);

      expect(prismaService.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            total: 325, // 100 + 225
          }),
        }),
      );
    });

    it('should handle duplicate product IDs in order', async () => {
      prismaService.product.findMany.mockResolvedValue([mockProduct]);
      prismaService.order.create.mockResolvedValue(mockOrder);

      // Same product ordered twice in different items
      const createOrderDto = {
        items: [
          { productId: 1, quantity: 1 },
          { productId: 1, quantity: 2 },
        ],
      };

      await service.create(1, createOrderDto);

      // Should create both items
      expect(prismaService.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            items: expect.objectContaining({
              create: expect.arrayContaining([
                expect.objectContaining({ productId: 1, quantity: 1 }),
                expect.objectContaining({ productId: 1, quantity: 2 }),
              ]),
            }),
          }),
        }),
      );
    });
  });

  describe('findAll', () => {
    it('should return user orders sorted by date', async () => {
      prismaService.order.findMany.mockResolvedValue([mockOrder]);

      const result = await service.findAll(1);

      expect(result).toEqual([mockOrder]);
      expect(prismaService.order.findMany).toHaveBeenCalledWith({
        where: { userId: 1 },
        include: { items: { include: { product: true } } },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return empty array if user has no orders', async () => {
      prismaService.order.findMany.mockResolvedValue([]);

      const result = await service.findAll(1);

      expect(result).toEqual([]);
    });
  });
});
