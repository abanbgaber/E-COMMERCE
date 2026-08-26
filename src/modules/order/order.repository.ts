import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { BaseRepository } from '../../common/database/repositories/base.repositories';
import { OrderDocument } from './models/order.type';
import { Order } from './models/order.schema';



@Injectable()
export class OrderRepository
  extends BaseRepository<OrderDocument>
{
  constructor(
    @InjectModel(Order.name)
    private readonly orderModel: Model<OrderDocument>,
  ) {
    super(orderModel);
  }
}