import { HydratedDocument } from 'mongoose';
import { Category } from './cateogroy.schema';

export type CategoryDocument =
  HydratedDocument<Category>;