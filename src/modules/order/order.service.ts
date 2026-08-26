import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ClientSession,
  Types,
} from 'mongoose';
import { OrderRepository } from './order.repository';
import { CartRepository } from '../cart/cart.repository';
import { ProductRepository } from '../product/product.repository';
import { CreateOrderDto, OrderQueryDto, OrderSource, UpdateOrderStatusDto } from './dto/order.dto';
import { OrderStatus, PaymentStatus } from './type';
import { unescape } from 'node:querystring';
import { StripeService } from '../../stripe/stripe.service';
@Injectable()
export class OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly cartRepository: CartRepository,
    private readonly productRepository: ProductRepository,
    private readonly stripeService: StripeService
  ) {}
  /*async create(
    userId: string,
    createOrderDto: CreateOrderDto,
    session: ClientSession,
  ) {
    const userObjectId =
      new Types.ObjectId(userId);

    // =========================
    // GET USER CART
    // =========================

    const cart =
      await this.cartRepository.findByField(
        'user',
        userObjectId,
      );

    if (!cart) {
      throw new NotFoundException(
        'Cart not found',
      );
    }

    if (!cart.items.length) {
      throw new BadRequestException(
        'Cart is empty',
      );
    }

    // =========================
    // PREPARE ORDER ITEMS
    // =========================

    const orderItems: any[] = [];

    let subtotal = 0;

    // =========================
    // CHECK PRODUCTS + STOCK
    // =========================

    for (const cartItem of cart.items) {
      const product =
        await this.productRepository.findById(
          cartItem.product.toString(),
        );

      if (!product || product.isDeleted) {
        throw new BadRequestException(
          'One of the products in the cart is no longer available',
        );
      }

      if (!product.isActive) {
        throw new BadRequestException(
          `Product "${product.name}" is inactive`,
        );
      }

      if (
        product.stock <
        cartItem.quantity
      ) {
        throw new BadRequestException(
          `Insufficient stock for product "${product.name}". Available stock: ${product.stock}`,
        );
      }

      // =========================
      // CALCULATE SUBTOTAL
      // =========================

      const itemSubtotal =
        product.price *
        cartItem.quantity;

      subtotal += itemSubtotal;

      // =========================
      // PRODUCT SNAPSHOT
      // =========================

      orderItems.push({
        product: product._id,

        name: product.name,

        slug: product.slug,

        price: product.price,

        images: product.images ?? [],

        quantity:
          cartItem.quantity,

        subtotal:
          itemSubtotal,
      });
    }

    // =========================
    // SHIPPING FEE
    // =========================

    const shippingFee = 0;

    // =========================
    // TOTAL
    // =========================

    const total =
      subtotal + shippingFee;

    // =========================
    // CREATE ORDER
    // =========================

    const order =
      await this.orderRepository.create(
        {
          user: userObjectId,

          items: orderItems,

          shippingAddress:
            createOrderDto.shippingAddress,

          subtotal,

          shippingFee,

          total,

          status:
            OrderStatus.PENDING,

          paymentStatus:
            PaymentStatus.PENDING,
        },
        undefined,
        session,
      );

    // =========================
    // DECREASE STOCK
    // =========================

    for (const item of cart.items) {
      await this.productRepository.updateById(
        item.product.toString(),
        {
          $inc: {
            stock: -item.quantity,
          },
        },
        undefined,
        session,
      );
    }

    // =========================
    // CLEAR CART
    // =========================

    cart.items = [];

    await cart.save({
      session,
    });
    // =========================
    // RETURN
    // =========================

    return {
      message:
        'Order created successfully',

      order,
    };
  }*/

    async create(
  userId: string,
  createOrderDto: CreateOrderDto,
  session: ClientSession,
) {
  const {
    source,
    product: productId,
    quantity,
    shippingAddress,
  } = createOrderDto;

  const userObjectId =
    new Types.ObjectId(userId);

  // =========================
  // PREPARE ORDER ITEMS
  // =========================

  const orderItems: any[] = [];

  let subtotal = 0;

  // ==================================================
  // CART
  // ==================================================

  if (source === OrderSource.CART) {
    // =========================
    // GET USER CART
    // =========================

    const cart =
      await this.cartRepository.findByField(
        'user',
        userObjectId,
        {
          includeDeleted: true,
        },
      );

    if (!cart) {
      throw new NotFoundException(
        'Cart not found',
      );
    }

    if (!cart.items.length) {
      throw new BadRequestException(
        'Cart is empty',
      );
    }

    // =========================
    // CHECK PRODUCTS + STOCK
    // =========================

    for (const cartItem of cart.items) {
      const product =
        await this.productRepository.findById(
          cartItem.product.toString(),
        );

      if (
        !product ||
        product.isDeleted
      ) {
        throw new BadRequestException(
          'One of the products in the cart is no longer available',
        );
      }

      if (!product.isActive) {
        throw new BadRequestException(
          `Product "${product.name}" is inactive`,
        );
      }

      if (
        product.stock <
        cartItem.quantity
      ) {
        throw new BadRequestException(
         ` Insufficient stock for product "${product.name}". Available stock: ${product.stock}`,
        );
      }

      // =========================
      // SUBTOTAL
      // =========================

      const itemSubtotal =
        product.price *
        cartItem.quantity;

      subtotal += itemSubtotal;

      // =========================
      // PRODUCT SNAPSHOT
      // =========================

      orderItems.push({
        product: product._id,

        name: product.name,

        slug: product.slug,

        price: product.price,

        images: product.images ?? [],

        quantity:
          cartItem.quantity,

        subtotal:
          itemSubtotal,
      });
    }

    // =========================
    // CLEAR CART
    // =========================

    cart.items = [];

    await cart.save({
      session,
    });
  }

  // ==================================================
  // BUY NOW
  // ==================================================

  else if (
    source === OrderSource.PRODUCT
  ) {
    // =========================
    // VALIDATE PRODUCT DATA
    // =========================

    if (!productId) {
      throw new BadRequestException(
        'Product ID is required',
      );
    }

    if (!quantity) {
      throw new BadRequestException(
        'Quantity is required',
      );
    }

    // =========================
    // GET PRODUCT
    // =========================

    const product =
      await this.productRepository.findById(
        productId,
      );

    if (
      !product ||
      product.isDeleted
    ) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    if (!product.isActive) {
      throw new BadRequestException(
        `Product "${product.name}" is inactive`,
      );
    }

    // =========================
    // CHECK STOCK
    // =========================

    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock for product "${product.name}". Available stock: ${product.stock}`,
      );
    }

    // =========================
    // CALCULATE SUBTOTAL
    // =========================

    const itemSubtotal =
      product.price * quantity;

    subtotal = itemSubtotal;

    // =========================
    // PRODUCT SNAPSHOT
    // =========================
    orderItems.push({
      product: product._id,

      name: product.name,

      slug: product.slug,

      price: product.price,

      images: product.images ?? [],

      quantity,

      subtotal: itemSubtotal,
    });
  }

  // =========================
  // SHIPPING FEE
  // =========================

  const shippingFee = 0;

  // =========================
  // TOTAL
  // =========================

  const total =
    subtotal + shippingFee;

  // =========================
  // CREATE ORDER
  // =========================

  const order =
    await this.orderRepository.create(
      {
        user: userObjectId,

        items: orderItems,

        shippingAddress,

        subtotal,

        shippingFee,

        total,

        status:
          OrderStatus.PENDING,

        paymentStatus:
          PaymentStatus.PENDING,
      },
      undefined,
      session,
    );

  // =========================
  // DECREASE STOCK
  // =========================

  for (const item of orderItems) {
    await this.productRepository.updateById(
      item.product.toString(),
      {
        $inc: {
          stock: -item.quantity,
        },
      },
      undefined,
      session,
    );
  }

  // =========================
  // RETURN
  // =========================

  return {
    message:
      'Order created successfully',

    order,
  };
}
  async findMyOrders(
  userId: string,
  query: OrderQueryDto,
) {
  const userObjectId =
    new Types.ObjectId(userId);

  const {
    page = 1,
    limit = 10,
    status,
  } = query;

  const filter: Record<string, any> = {
    user: userObjectId,
  };

  if (status) {
    filter.status = status;
  }

  return this.orderRepository.paginate({
    page,
    limit,
    filter,
    populate: [
      {
        path: 'items.product',
      },
      {
        path: 'user',
        select:
          'firstName lastName email',
      },
    ],
    sort: {
      createdAt: -1,
    },
  });
}
async findMyOrderById(
  userId: string,
  orderId: string,
) {
  if (!Types.ObjectId.isValid(orderId)) {
    throw new BadRequestException(
      'Invalid order ID',
    );
  }

  const userObjectId =
    new Types.ObjectId(userId);

  const order =
    await this.orderRepository.findOne({
      _id: orderId,
      user: userObjectId,
      isDeleted: false,
    });

  if (!order) {
    throw new NotFoundException(
      'Order not found',
    );
  }

  await order.populate([
    {
      path: 'items.product',
      select:
        'name slug price images isActive',
    },
    {
      path: 'user',
      select:
        'firstName lastName email phone',
    },
  ]);

  return {
    order,
  };
}
async cancelOrder(
  userId: string,
  orderId: string,
  session: ClientSession,
) {
  if (!Types.ObjectId.isValid(orderId)) {
    throw new BadRequestException(
      'Invalid order ID',
    );
  }

  const userObjectId =
    new Types.ObjectId(userId);

  const order =
    await this.orderRepository.findOne({
      _id: orderId,
      user: userObjectId,
      isDeleted: false,
    });

  if (!order) {
    throw new NotFoundException(
      'Order not found',
    );
  }

  // =========================
  // CHECK ORDER STATUS
  // =========================

  if (
    order.status !==
      OrderStatus.PENDING &&
    order.status !==
      OrderStatus.CONFIRMED
  ) {
    throw new BadRequestException(
      'Order cannot be cancelled at this stage',
    );
  }

  // =========================
  // RESTORE STOCK
  // =========================

  for (const item of order.items) {
    await this.productRepository.updateById(
      item.product.toString(),
      {
        $inc: {
          stock: item.quantity,
        },
      },
      undefined,
      session,
    );
  }

  // =========================
  // CANCEL ORDER
  // =========================

  const updatedOrder =
    await this.orderRepository.updateById(
      orderId,
      {
        status:
          OrderStatus.CANCELLED,
      },
      undefined,
      session,
    );

  return {
    message:
      'Order cancelled successfully',
    order: updatedOrder,
  };
}
async findAll(
  query: OrderQueryDto,
) {
  const {
    page = 1,
    limit = 10,
    status,
  } = query;

  const filter: Record<string, any> = {
    isDeleted: false,
  };

  if (status) {
    filter.status = status;
  }

  return this.orderRepository.paginate({
    page,
    limit,
    filter,
    populate: [
      {
        path: 'user',
        select:
          'firstName lastName email phone',
      },
      {
        path: 'items.product',
        select:
          'name slug price images',
      },
    ],
    sort: {
      createdAt: -1,
    },
  });
}
async findById(
  orderId: string,
) {
  if (!Types.ObjectId.isValid(orderId)) {
    throw new BadRequestException(
      'Invalid order ID',
    );
  }

  const order =
    await this.orderRepository.findOne({
      _id: orderId,
      isDeleted: false,
    });

  if (!order) {
    throw new NotFoundException(
      'Order not found',
    );
  }

  await order.populate([
    {
      path: 'user',
      select:
        'firstName lastName email phone',
    },
    {
      path: 'items.product',
      select:
        'name slug price images isActive',
    },
  ]);

  return {
    order,
  };
}
async updateStatus(
  orderId: string,
  updateOrderStatusDto: UpdateOrderStatusDto,
) {
  const order =
    await this.orderRepository.findById(orderId);

  if (!order) {
    throw new NotFoundException(
      'Order not found',
    );
  }

  const newStatus =
    updateOrderStatusDto.status;

  // Same status
  if (order.status === newStatus) {
    throw new BadRequestException(
      `Order is already ${newStatus}`,
    );
  }

  // =========================
  // VALID STATUS TRANSITIONS
  // =========================

  const allowedTransitions: Record<
    OrderStatus,
    OrderStatus[]
  > = {
    [OrderStatus.PENDING]: [
      OrderStatus.CONFIRMED,
      OrderStatus.CANCELLED,
    ],

    [OrderStatus.CONFIRMED]: [
      OrderStatus.PROCESSING,
      OrderStatus.CANCELLED,
    ],

    [OrderStatus.PROCESSING]: [
      OrderStatus.SHIPPED,
      OrderStatus.CANCELLED,
    ],

    [OrderStatus.SHIPPED]: [
      OrderStatus.DELIVERED,
    ],

    [OrderStatus.DELIVERED]: [],

    [OrderStatus.CANCELLED]: [],
  };

  const allowed =
    allowedTransitions[
      order.status
    ]?.includes(newStatus);

  if (!allowed) {
    throw new BadRequestException(
      `Cannot change order status from ${order.status} to ${newStatus}`,
    );
  }

  // =========================
  // UPDATE ORDER
  // =========================

  return this.orderRepository.updateById(
    orderId,
    {
      status: newStatus,
    },
  );
}
/*async updateStatus(
  orderId: string,
 updateOrderStatusDto: UpdateOrderStatusDto
  
) {
  const { status } =updateOrderStatusDto;
  if (!Types.ObjectId.isValid(orderId)) {
    throw new BadRequestException(
      'Invalid order ID',
    );
  }

  const order =
    await this.orderRepository.findOne({
      _id: orderId,
      isDeleted: false,
    });

  if (!order) {
    throw new NotFoundException(
      'Order not found',
    );
  }

  const allowedTransitions: Record<
    OrderStatus,
    OrderStatus[]
  > = {
    [OrderStatus.PENDING]: [
      OrderStatus.CONFIRMED,
      OrderStatus.CANCELLED,
    ],

    [OrderStatus.CONFIRMED]: [
      OrderStatus.PROCESSING,
      OrderStatus.CANCELLED,
    ],

    [OrderStatus.PROCESSING]: [
      OrderStatus.SHIPPED,
    ],

    [OrderStatus.SHIPPED]: [
      OrderStatus.DELIVERED,
    ],

    [OrderStatus.DELIVERED]: [],

    [OrderStatus.CANCELLED]: [],
  };

  const allowed =
    allowedTransitions[
      order.status
    ];

  if (!allowed.includes(status)) {
    throw new BadRequestException(
      `Cannot change order status from ${order.status} to ${status}`,
    );
  }

  const updatedOrder =
    await this.orderRepository.updateById(
      orderId,
      {
        status,
      },
    );

  return {
    message:
      'Order status updated successfully',
    order: updatedOrder,
  };
}*/
async cancelPaidOrder(
  userId: string,
  orderId: string,
  session?: ClientSession,
) {
  const order =
    await this.orderRepository.findById(
      orderId,
    );

  if (!order) {
    throw new NotFoundException(
      'Order not found',
    );
  }

  if (
    order.user.toString() !== userId
  ) {
    throw new BadRequestException(
      'You cannot cancel this order',
    );
  }

  if (
    order.paymentStatus !==
    PaymentStatus.PAID
  ) {
    throw new BadRequestException(
      'Order is not paid',
    );
  }

  if (
    !order.stripePaymentIntentId
  ) {
    throw new BadRequestException(
      'Stripe Payment Intent ID not found',
    );
  }

  if (
    [
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
      OrderStatus.CANCELLED,
    ].includes(order.status)
  ) {
    throw new BadRequestException(
      `Order cannot be cancelled from ${order.status} status`,
    );
  }

  // Refund from Stripe
  await this.stripeService.createRefund(
    order.stripePaymentIntentId,
  );

  // Cancel order after successful refund
  return this.orderRepository.updateById(
    orderId,
    {
      status: OrderStatus.CANCELLED,
      paymentStatus:
        PaymentStatus.REFUNDED,
    },
    undefined,
    session,
  );
}
}