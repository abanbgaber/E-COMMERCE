import { HydratedDocument } from 'mongoose';
import { Address } from './address.schema';


export type addressDocument =
  HydratedDocument<Address>;