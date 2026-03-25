import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CreateAddonGroupDto } from './dto/create-addon-group.dto';
import { UpdateAddonGroupDto } from './dto/update-addon-group.dto';

@Injectable()
export class AddonsService {
  constructor(private readonly prisma: PrismaService) { }

  async create(dto: CreateAddonGroupDto) {
    const { categoryIds, productIds, options, ...groupData } = dto;

    return this.prisma.addonGroup.create({
      data: {
        ...groupData,
        categories: categoryIds ? { connect: categoryIds.map((id) => ({ id })) } : undefined,
        products: productIds ? { connect: productIds.map((id) => ({ id })) } : undefined,
        options: options ? { create: options } : undefined,
      },
      include: {
        options: {
          orderBy: { order: 'asc' },
        },
        categories: true,
        products: true,
      },
    });
  }

  findAll(categoryId?: number, productId?: number) {
    const whereConditions: any[] = [];

    if (categoryId) {
      whereConditions.push({ categories: { some: { id: categoryId } } });
    }
    if (productId) {
      whereConditions.push({ products: { some: { id: productId } } });
    }

    return this.prisma.addonGroup.findMany({
      where: whereConditions.length > 0
        ? {
          isActive: true,
          OR: whereConditions,
        }
        : undefined,
      include: {
        options: {
          where: (categoryId || productId) ? { isActive: true } : undefined,
          orderBy: { order: 'asc' },
        },
        categories: true,
        products: true,
      },
      orderBy: { order: 'asc' },
    });
  }

  async findOne(id: number) {
    const group = await this.prisma.addonGroup.findUnique({
      where: { id },
      include: {
        options: {
          orderBy: { order: 'asc' },
        },
        categories: true,
        products: true,
      },
    });

    if (!group) {
      throw new NotFoundException(`AddonGroup #${id} not found`);
    }
    return group;
  }

  async update(id: number, dto: UpdateAddonGroupDto) {
    const { categoryIds, productIds, options, ...groupData } = dto;

    const updateData: any = {
      ...groupData,
      categories: categoryIds ? { set: categoryIds.map((cid) => ({ id: cid })) } : undefined,
      products: productIds ? { set: productIds.map((pid) => ({ id: pid })) } : undefined,
    };

    if (options !== undefined) {
      const existingOptions = await this.prisma.addonOption.findMany({ where: { groupId: id } });
      const incomingIds = options.filter((o) => o.id).map((o) => o.id);

      const toDelete = existingOptions
        .filter((o) => !incomingIds.includes(o.id))
        .map((o) => ({ id: o.id }));
      const toUpdate = options
        .filter((o) => o.id)
        .map((o) => ({
          where: { id: o.id },
          data: {
            title: o.title,
            description: o.description,
            priceType: o.priceType,
            priceValue: o.priceValue,
            isDefault: o.isDefault,
            isRecommended: o.isRecommended,
            isActive: o.isActive,
            order: o.order,
          },
        }));
      const toCreate = options
        .filter((o) => !o.id)
        .map((o) => ({
          title: o.title,
          description: o.description,
          priceType: o.priceType,
          priceValue: o.priceValue,
          isDefault: o.isDefault,
          isRecommended: o.isRecommended,
          isActive: o.isActive,
          order: o.order,
        }));

      updateData.options = {
        delete: toDelete.length > 0 ? toDelete : undefined,
        update: toUpdate.length > 0 ? toUpdate : undefined,
        create: toCreate.length > 0 ? toCreate : undefined,
      };
    }

    return this.prisma.addonGroup.update({
      where: { id },
      data: updateData,
      include: {
        options: {
          orderBy: { order: 'asc' },
        },
        categories: true,
        products: true,
      },
    });
  }

  async remove(id: number) {
    return this.prisma.addonGroup.delete({
      where: { id },
    });
  }
}
