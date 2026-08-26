import { HydratedDocument } from 'mongoose';

import { Order } from './order.schema';

export type OrderDocument =
  HydratedDocument<Order>;