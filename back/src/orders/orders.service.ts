import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Product } from '@prisma/client';
import { Queue } from 'bullmq';

import { EmailService } from '../email/email.service';
import { PrismaService } from '../prisma/prisma.service';

import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
    @InjectQueue('amocrm') private readonly amocrmQueue: Queue,
  ) {}

  async create(userId: number | undefined, createOrderDto: CreateOrderDto) {
    const { items } = createOrderDto;
    this.logger.log(`Creating order for user ${userId} with items: ${JSON.stringify(items)}`);
    const products = await this.validateProducts(items);
    const { orderItemsData, total } = await this.calculateOrderItems(items, products);

    const order = await this.prisma.order.create({
      data: {
        userId,
        guestName: createOrderDto.guestName,
        guestPhone: createOrderDto.guestPhone,
        guestEmail: createOrderDto.guestEmail,
        total,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: true,
      },
    });

    // Queue order confirmation email (only if email exists)
    const email = order.user?.email || order.guestEmail;
    const name = order.user?.name || order.guestName;

    if (email) {
      await this.emailService.queueOrderConfirmation({
        orderId: order.id,
        userEmail: email,
        userName: name || 'Guest',
        total: Number(order.total),
        itemsCount: order.items.length,
      });
    }

    // Handle AmoCRM integration (asynchronous via Queue)
    try {
      await this.amocrmQueue.add(
        'create-lead',
        {
          orderId: order.id,
          extraData: createOrderDto,
        },
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 5000,
          },
        },
      );
      this.logger.log(`Queued AmoCRM lead creation for Order #${order.id}`);
    } catch (e) {
      this.logger.error('Failed to queue AmoCRM job', e);
    }

    return order;
  }

  findAll(userId: number) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  findAllAdmin() {
    return this.prisma.order.findMany({
      include: {
        user: true,
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async validateProducts(items: CreateOrderDto['items']): Promise<Product[]> {
    const uniqueProductIds = [...new Set(items.map((item) => item.productId))];
    const products = await this.prisma.product.findMany({
      where: { id: { in: uniqueProductIds } },
    });

    if (products.length !== uniqueProductIds.length) {
      const foundIds = products.map((p: Product) => p.id);
      const missingId = uniqueProductIds.find((id) => !foundIds.includes(id));
      this.logger.error(`Product with ID ${missingId} not found`);
      throw new NotFoundException(`Product with ID ${missingId} not found`);
    }

    return products;
  }

  private async calculateOrderItems(items: CreateOrderDto['items'], products: Product[]) {
    const productMap = new Map(products.map((p) => [p.id, p]));
    let total = 0;

    // Fetch all requested addon options
    const requestedAddonOptionIds = items.flatMap(
      (i) => i.addons?.map((a) => a.addonOptionId) || [],
    );
    const addonOptions = await this.prisma.addonOption.findMany({
      where: { id: { in: requestedAddonOptionIds } },
    });
    const addonOptionMap = new Map(addonOptions.map((ao) => [ao.id, ao]));

    const orderItemsData = items.map((item) => {
      const product = productMap.get(item.productId);

      if (!product) {
        throw new NotFoundException(`Product with ID ${item.productId} not found`);
      }

      const itemBasePrice = Number(product.price);
      let itemAddonsPrice = 0;
      let selectedAddonsSnapshot = null;

      if (item.addons && item.addons.length > 0) {
        selectedAddonsSnapshot = item.addons.map((addonReq) => {
          const addonOpt = addonOptionMap.get(addonReq.addonOptionId);
          if (!addonOpt) {
            throw new NotFoundException(`Addon option with ID ${addonReq.addonOptionId} not found`);
          }

          let addonPrice = 0;
          if (addonOpt.priceType === 'FIXED') {
            addonPrice = Number(addonOpt.priceValue);
          } else if (addonOpt.priceType === 'PERCENTAGE') {
            addonPrice = (itemBasePrice * Number(addonOpt.priceValue)) / 100;
          }

          itemAddonsPrice += addonPrice;

          return {
            id: addonOpt.id,
            title: addonOpt.title,
            price: addonPrice,
          };
        });
      }

      const rowTotal = (itemBasePrice + itemAddonsPrice) * item.quantity;
      total += rowTotal;

      return {
        productId: item.productId,
        quantity: item.quantity,
        price: product.price, // Store just the base price in the regular price column for clarity
        addons: selectedAddonsSnapshot ? selectedAddonsSnapshot : undefined,
      };
    });

    return { orderItemsData, total };
  }
}
