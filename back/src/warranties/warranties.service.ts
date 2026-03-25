import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class WarrantiesService {
    constructor(private prisma: PrismaService) { }

    async findAllGroups() {
        return this.prisma.warrantyGroup.findMany({
            include: {
                items: {
                    orderBy: { order: 'asc' }
                }
            },
            orderBy: { order: 'asc' }
        });
    }

    async findGroupById(id: number) {
        const group = await this.prisma.warrantyGroup.findUnique({
            where: { id },
            include: {
                items: {
                    orderBy: { order: 'asc' }
                }
            }
        });

        if (!group) throw new NotFoundException('Warranty group not found');
        return group;
    }

    async createGroup(data: Prisma.WarrantyGroupCreateInput) {
        return this.prisma.warrantyGroup.create({
            data,
            include: { items: true }
        });
    }

    async updateGroup(id: number, data: Prisma.WarrantyGroupUpdateInput) {
        return this.prisma.warrantyGroup.update({
            where: { id },
            data,
            include: { items: true }
        });
    }

    async deleteGroup(id: number) {
        return this.prisma.warrantyGroup.delete({
            where: { id }
        });
    }

    // Items
    async createItem(groupId: number, data: Prisma.WarrantyItemCreateWithoutGroupInput) {
        return this.prisma.warrantyItem.create({
            data: {
                ...data,
                group: { connect: { id: groupId } }
            }
        });
    }

    async updateItem(id: number, data: Prisma.WarrantyItemUpdateInput) {
        return this.prisma.warrantyItem.update({
            where: { id },
            data
        });
    }

    async deleteItem(id: number) {
        return this.prisma.warrantyItem.delete({
            where: { id }
        });
    }
}
