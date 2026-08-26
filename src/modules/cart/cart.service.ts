import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CartRepository } from './cart.repository';
import { ProductService } from '../product/product.service';
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto';
import { Types } from 'mongoose'

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productService: ProductService,
  ) {}

 /* async addToCart(
    userId: string,
    addToCartDto: AddToCartDto,
  ) {
    const {
      product: productId,
      quantity,
    } = addToCartDto;

    // =========================
    // CHECK PRODUCT
    // =========================

    const productResult =
      await this.productService.findById(
        productId,
      );

    if (!productResult?.product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    const product =
      productResult.product;

    // =========================
    // CHECK PRODUCT STATUS
    // =========================

    if (!product.isActive) {
      throw new BadRequestException(
        'Product is inactive',
      );
    }

    // =========================
    // CHECK STOCK
    // =========================

    if (product.stock < quantity) {
      throw new BadRequestException(
       ` Insufficient stock. Available stock: ${product.stock}`,
      );
    }

    // =========================
    // FIND USER CART
    // =========================

    let cart =
      await this.cartRepository.findByField(
        'user',
        userId,
      );

    // =========================
    // CREATE CART
    // =========================

    if (!cart) {
      cart =
        await this.cartRepository.create({
          user: userId,
          items: [
            {
              product: productId,
              quantity,
            },
          ],
        });

      return {
        message:
          'Product added to cart successfully',
        cart,
      };
    }

    // =========================
    // CHECK EXISTING PRODUCT
    // =========================

    const existingItem =
      cart.items.find(
        (item) =>
          item.product.toString() ===
          productId,
      );

    if (existingItem) {
      const newQuantity =
        existingItem.quantity +
        quantity;

      if (
        product.stock <
        newQuantity
      ) {
        throw new BadRequestException(
         ` Insufficient stock. Available stock: ${product.stock}`,
        );
      }

      existingItem.quantity =
        newQuantity;
    } else {
      cart.items.push({
        product: productId,
        quantity,
      });
    }

    await cart.save();

    return {
      message:
        'Product added to cart successfully',
      cart,
    };
  }*/

   /* async addToCart(
  userId: string,
  addToCartDto: AddToCartDto,
) {
  const {
    product: productId,
    quantity,
  } = addToCartDto;

  // =========================
  // CONVERT IDS
  // =========================

  const userObjectId =
    new Types.ObjectId(userId);

  const productObjectId =
    new Types.ObjectId(productId);

  // =========================
  // CHECK PRODUCT
  // =========================

  const productResult =
    await this.productService.findById(
      productId,
    );

  if (!productResult?.product) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  const product =
    productResult.product;

  // =========================
  // CHECK PRODUCT STATUS
  // =========================

  if (!product.isActive) {
    throw new BadRequestException(
      'Product is inactive',
    );
  }

  // =========================
  // CHECK STOCK
  // =========================

  if (product.stock < quantity) {
    throw new BadRequestException(
      `Insufficient stock. Available stock: ${product.stock}`,
    );
  }

  // =========================
  // FIND USER CART
  // =========================

  let cart =
    await this.cartRepository.findByField(
      'user',
      userObjectId,
    );

  // =========================
  // CREATE CART
  // =========================

  if (!cart) {
    cart =
      await this.cartRepository.create({
        user: userObjectId,

        items: [
          {
            product: productObjectId,
            quantity,
          },
        ],
      });

    return {
      message:
        'Product added to cart successfully',
      cart,
    };
  }

  // =========================
  // CHECK EXISTING PRODUCT
  // =========================

  const existingItem =
    cart.items.find(
      (item) =>
        item.product.toString() ===
        productId,
    );

  if (existingItem) {
    const newQuantity =
      existingItem.quantity +
      quantity;

    if (
      product.stock <
      newQuantity
    ) {
      throw new BadRequestException(
        `Insufficient stock. Available stock: ${product.stock}`,
      );
    }

    existingItem.quantity =
      newQuantity;
  } else {
    cart.items.push({
      product: productObjectId,
      quantity,
    });
  }

  await cart.save();

  return {
    message:
      'Product added to cart successfully',
    cart,
  };
}*/
/*async addToCart(
  userId: string,
  addToCartDto: AddToCartDto,
) {
  const userObjectId =
    new Types.ObjectId(userId);

  // =========================
  // FIND USER CART
  // =========================

  let cart =
    await this.cartRepository.findByField(
      'user',
      userObjectId,
    );

  // =========================
  // CREATE CART IF NOT EXISTS
  // =========================

  if (!cart) {
    cart =
      await this.cartRepository.create({
        user: userObjectId,
        items: [],
      });
  }

  // =========================
  // PROCESS ITEMS
  // =========================

  for (const item of addToCartDto.items) {
    const {
      product: productId,
      quantity,
    } = item;

    const productObjectId =
      new Types.ObjectId(productId);

    // =========================
    // CHECK PRODUCT
    // =========================

    const productResult =
      await this.productService.findById(
        productId,
      );

    if (!productResult?.product) {
      throw new NotFoundException(
       ` Product ${productId} not found`,
      );
    }

    const product =
      productResult.product;

    // =========================
    // CHECK PRODUCT STATUS
    // =========================

    if (!product.isActive) {
      throw new BadRequestException(
        `Product "${product.name}" is inactive`,
      );
    }

    // =========================
    // CHECK EXISTING ITEM
    // =========================

    const existingItem =
      cart.items.find(
        (cartItem) =>
          cartItem.product.toString() ===
          productId,
      );

    // =========================
    // CALCULATE NEW QUANTITY
    // =========================

    const newQuantity =
      existingItem
        ? existingItem.quantity + quantity
        : quantity;

    // =========================
    // CHECK STOCK
    // =========================

    if (
      product.stock <
      newQuantity
    ) {
      throw new BadRequestException(
       ` Insufficient stock for "${product.name}". Available stock: ${product.stock}`,
      );
    }

    // =========================
    // UPDATE EXISTING ITEM
    // =========================

    if (existingItem) {
      existingItem.quantity =
        newQuantity;
    }

    // =========================
    // ADD NEW ITEM
    // =========================

    else {
      cart.items.push({
        product: productObjectId,
        quantity,
      });
    }
  }

  // =========================
  // SAVE CART
  // =========================

  await cart.save();

  return {
    message:
      'Products added to cart successfully',
    cart,
  };
}*/
async addToCart(
  userId: string,
  addToCartDto: AddToCartDto,
) {
  const userObjectId =
    new Types.ObjectId(userId);

  // =========================
  // FIND USER CART
  // =========================

  let cart =
    await this.cartRepository.findByField(
      'user',
      userObjectId,
      {
        includeDeleted: true,
      },
    );


  // =========================
  // CREATE CART IF NOT EXISTS
  // =========================

  if (!cart) {
    cart =
      await this.cartRepository.create({
        user: userObjectId,
        items: [],
      });
  }

  // =========================
  // ADD / UPDATE ITEMS
  // =========================

  for (const item of addToCartDto.items) {
    const {
      product: productId,
      quantity,
    } = item;

    const productObjectId =
      new Types.ObjectId(productId);

    // =========================
    // CHECK PRODUCT
    // =========================

    const productResult =
      await this.productService.findById(
        productId,
      );

    if (!productResult?.product) {
      throw new NotFoundException(
        `Product ${productId} not found`,
      );
    }

    const product =
      productResult.product;

    // =========================
    // CHECK PRODUCT STATUS
    // =========================

    if (!product.isActive) {
      throw new BadRequestException(
        `Product "${product.name}" is inactive`,
      );
    }

    // =========================
    // CHECK EXISTING ITEM
    // =========================

    const existingItem =
      cart.items.find(
        (cartItem) =>
          cartItem.product.toString() ===
          productId,
      );

    // =========================
    // CALCULATE NEW QUANTITY
    // =========================

    const newQuantity =
      existingItem
        ? existingItem.quantity + quantity
        : quantity;

    // =========================
    // CHECK STOCK
    // =========================

    if (product.stock < newQuantity) {
      throw new BadRequestException(
        `Insufficient stock for "${product.name}". Available stock: ${product.stock}`,
      );
    }

    // =========================
    // UPDATE EXISTING ITEM
    // =========================

    if (existingItem) {
      existingItem.quantity =
        newQuantity;
    }

    // =========================
    // ADD NEW ITEM
    // =========================

    else {
      cart.items.push({
        product: productObjectId,
        quantity,
      });
    }
  }

  // =========================
  // SAVE CART
  // =========================

  await cart.save();

  return {
    message:
      'Products added to cart successfully',
    cart,
  };
}
 /*   async getMyCart(userId: string) {
  const userObjectId =
    new Types.ObjectId(userId);

  const cart =
    await this.cartRepository.findByField(
      'user',
      userObjectId,
    );

  if (!cart) {
    return {
      message: 'Cart is empty',
      cart: {
        items: [],
      },
    };
  }

  await cart.populate({
    path: 'items.product',
    populate: [
      {
        path: 'brand',
      },
      {
        path: 'category',
      },
    ],
  });

  return {
    cart,
  };
}*/
async getMyCart(userId: string) {
  const userObjectId =
    new Types.ObjectId(userId);

  const cart =
    await this.cartRepository.findByField(
      'user',
      userObjectId,
      {
        includeDeleted: true,
      },
    );

  if (!cart) {
    return {
      message: 'Cart is empty',
      cart: {
        items: [],
      },
    };
  }

  await cart.populate({
    path: 'items.product',
    populate: [
      {
        path: 'brand',
      },
      {
        path: 'category',
      },
    ],
  });

  return {
    cart,
  };
}
async updateItemQuantity(
  userId: string,
  productId: string,
  updateCartItemDto: UpdateCartItemDto,
) {
  const userObjectId =
    new Types.ObjectId(userId);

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

  const item =
    cart.items.find(
      (item) =>
        item.product.toString() ===
        productId,
    );

  if (!item) {
    throw new NotFoundException(
      'Product not found in cart',
    );
  }

  const productResult =
    await this.productService.findById(
      productId,
    );

  if (!productResult?.product) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  const product =
    productResult.product;

  if (!product.isActive) {
    throw new BadRequestException(
      'Product is inactive',
    );
  }

  const { quantity } =
    updateCartItemDto;

  if (product.stock < quantity) {
    throw new BadRequestException(
      `Insufficient stock. Available stock: ${product.stock}`,
    );
  }

  item.quantity = quantity;

  await cart.save();

  return {
    message:
      'Cart item quantity updated successfully',
    cart,
  };
}

async removeItem(
  userId: string,
  productId: string,
) {
  const userObjectId =
    new Types.ObjectId(userId);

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

  const itemExists =
    cart.items.some(
      (item) =>
        item.product.toString() ===
        productId,
    );

  if (!itemExists) {
    throw new NotFoundException(
      'Product not found in cart',
    );
  }

  cart.items =
    cart.items.filter(
      (item) =>
        item.product.toString() !==
        productId,
    );

  await cart.save();

  return {
    message:
      'Product removed from cart successfully',
    cart,
  };
}
async clearCart(userId: string) {
  const userObjectId =
    new Types.ObjectId(userId);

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
      'Cart is already empty',
    );
  }

  cart.items = [];

  await cart.save();

  return {
    message:
      'Cart cleared successfully',
    cart,
  };
}

}
