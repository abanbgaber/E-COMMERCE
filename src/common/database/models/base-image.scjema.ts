import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
@Schema({
  _id: false,
})
export  class BaseImage {
  @Prop({
    //required: true,
    trim: true,
  })
  url?: string;

  @Prop({
    required: true,
    trim: true,
  })
  key?: string;

  @Prop({
    required: true,
  })
  mimeType?: string;

  @Prop({
    required: true,
    min: 0,
  })
  size?: number;
}

export const BaseImageSchema = SchemaFactory.createForClass(BaseImage);