import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  Connection,
} from 'mongoose';
import { OrderService } from './order.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/user.enums';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateOrderDto, OrderQueryDto, UpdateOrderStatusDto } from './dto/order.dto';
import { InjectConnection } from '@nestjs/mongoose';

@Controller('orders')
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    @InjectConnection()
    private readonly connection: Connection
  ) {}

  @Post()
async create(
  @CurrentUser('sub')
  userId: string,

  @Body()
  createOrderDto: CreateOrderDto,
) {
  const session =
    await this.connection.startSession();

  try {
    let result;

    await session.withTransaction(
      async () => {
        result =
          await this.orderService.create(
            userId,
            createOrderDto,
            session,
          );
      },
    );

    return result;
  } finally {
    await session.endSession();
  }
}
@Get('my-orders')
async findMyOrders(
  @CurrentUser('sub')
  userId: string,

  @Query()
  query: OrderQueryDto,
) {
  return this.orderService.findMyOrders(
    userId,
    query,
  );
}
@Get(':id')
async findMyOrderById(
  @Param('id') orderId: string,

  @CurrentUser('sub')
  userId: string,
) {
  return this.orderService.findMyOrderById(
    userId,
    orderId,
  );
}
@Patch(':id/cancel')
async cancelOrder(
  @Param('id')
  orderId: string,

  @CurrentUser('sub')
  userId: string,
) {
  const session =
    await this.connection.startSession();

  try {
    let result;

    await session.withTransaction(
      async () => {
        result =
          await this.orderService.cancelOrder(
            userId,
            orderId,
            session,
          );
      },
    );

    return result;
  } finally {
    await session.endSession();
  }
}
@Get()
@UseGuards(
  JwtAuthGuard,
  RolesGuard,
)
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async findAll(
  @Query()
  query: OrderQueryDto,
) {
  return this.orderService.findAll(
    query,
  );
}
@Get(':id')
@UseGuards(
  JwtAuthGuard,
  RolesGuard,
)
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async findById(
  @Param('id')
  orderId: string,
) {
  return this.orderService.findById(
    orderId,
  );
}
@Patch(':id/status')
@UseGuards(
  JwtAuthGuard,
  RolesGuard,
)
@Roles(
  Role.ADMIN,
)
async updateStatus(
  @Param('id') orderId: string,
  @Body() updateOrderStatusDto: UpdateOrderStatusDto,
) {
  return this.orderService.updateStatus(
    orderId,
    updateOrderStatusDto,
  );
}
@Patch(':id/cancel-paid')
async cancelPaidOrder(
  @Param('id')
  orderId: string,

  @CurrentUser('sub')
  userId: string,
) {
  const session =
    await this.connection.startSession();

  try {
    let result;

    await session.withTransaction(
      async () => {
        result =
          await this.orderService.cancelPaidOrder(
            userId,
            orderId,
            session,
          );
      },
    );

    return result;
  } finally {
    await session.endSession();
  }
}
}