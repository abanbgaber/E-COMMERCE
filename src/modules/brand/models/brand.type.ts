import { HydratedDocument } from 'mongoose';
import { Brand } from './brand.scehma';


export type BrandDocument =
  HydratedDocument<Brand>;