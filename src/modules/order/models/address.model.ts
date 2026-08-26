import { MongooseModule } from '@nestjs/mongoose';
import { Address, AddressSchema } from './address.schema';



export const AdderssModel =
  MongooseModule.forFeature([
    {
      name: Address.name,
      schema: AddressSchema,
    },
  ]);