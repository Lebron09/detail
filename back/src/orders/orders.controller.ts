import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Logger,
  Post,
  Request,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { RequestWithUser } from '../auth/interfaces/request-with-user.interface';
import { ProductEntity } from '../products/entities/product.entity';
import { UserEntity } from '../users/entities/user.entity';

import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity, OrderItemEntity } from './entities/order.entity';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@Controller('orders')
@UseInterceptors(ClassSerializerInterceptor)
export class OrdersController {
  private readonly logger = new Logger(OrdersController.name);

  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Create order' })
  @ApiResponse({ status: 201, description: 'Order created', type: OrderEntity })
  async create(@Request() req: RequestWithUser, @Body() createOrderDto: CreateOrderDto) {
    const userId = req.user?.userId;
    const order = await this.ordersService.create(userId, createOrderDto);
    return this.mapOrder(order);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get user orders' })
  @ApiResponse({ status: 200, description: 'User orders history', type: [OrderEntity] })
  async findAll(@Request() req: RequestWithUser) {
    try {
      const orders =
        req.user.role === 'ADMIN'
          ? await this.ordersService.findAllAdmin()
          : await this.ordersService.findAll(req.user.userId);

      return orders.map((order) => this.mapOrder(order));
    } catch (error) {
      this.logger.error('Error fetching orders', error);
      throw error;
    }
  }

  private mapOrder(order: any): OrderEntity {
    return new OrderEntity({
      ...order,
      items: order.items.map(
        (i: any) =>
          new OrderItemEntity({
            ...i,
            product: new ProductEntity(i.product),
          }),
      ),
      user: order.user ? new UserEntity(order.user) : undefined,
    });
  }
}
