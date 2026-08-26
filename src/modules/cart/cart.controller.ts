import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('items')
  async addToCart(
    @CurrentUser('sub')
    userId: string,

    @Body()
    addToCartDto: AddToCartDto,
  ) {
    return this.cartService.addToCart(userId, addToCartDto);
  }
  @Get()
  async getMyCart(
    @CurrentUser('sub')
    userId: string,
  ) {
    return this.cartService.getMyCart(userId);
  }
  @Patch('items/:productId')
  async updateItemQuantity(
    @Param('productId')
    productId: string,

    @CurrentUser('sub')
    userId: string,

    @Body()
    updateCartItemDto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItemQuantity(
      userId,
      productId,
      updateCartItemDto,
    );
  }
  @Delete('items/:productId')
  async removeItem(
    @Param('productId')
    productId: string,

    @CurrentUser('sub')
    userId: string,
  ) {
    return this.cartService.removeItem(userId, productId);
  }
  @Delete()
  async clearCart(
    @CurrentUser('sub')
    userId: string,
  ) {
    return this.cartService.clearCart(userId);
  }
}
