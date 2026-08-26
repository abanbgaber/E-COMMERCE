import {
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';

@Schema({
  _id: false,
})
export class Address {
  @Prop({
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100,
  })
  country!: string;

  @Prop({
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100,
  })
  city!: string;

  @Prop({
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100,
  })
  state!: string;

  @Prop({
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 200,
  })
  street!: string;

  @Prop({
    required: true,
    trim: true,
    maxlength: 50,
  })
  building!: string;

  @Prop({
    trim: true,
    maxlength: 20,
  })
  floor?: string;

  @Prop({
    trim: true,
    maxlength: 20,
  })
  apartment?: string;

  @Prop({
    required: true,
    trim: true,
    maxlength: 20,
  })
  postalCode!: string;

  @Prop({
    trim: true,
    maxlength: 500,
  })
  notes?: string;
}

export const AddressSchema =
  SchemaFactory.createForClass(Address);