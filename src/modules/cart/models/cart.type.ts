import { HydratedDocument } from 'mongoose';

import { Cart } from './cart.schema';

export type CartDocument =
  HydratedDocument<Cart>;