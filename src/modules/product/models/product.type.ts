import { HydratedDocument } from 'mongoose';
import { Product } from './product.schema';

export type ProductDocument =
  HydratedDocument<Product>;