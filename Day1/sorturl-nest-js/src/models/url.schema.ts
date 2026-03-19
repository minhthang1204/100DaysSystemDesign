import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UrlDocument = Url & Document;

@Schema({ collection: 'urls', timestamps: { createdAt: 'createdAt', updatedAt: false } })
export class Url {
  @Prop({ required: true, unique: true, index: true })
  shortCode: string;

  @Prop({ required: true, index: true })
  originalUrl: string;

  @Prop({ default: 0 })
  clickCount: number;

  @Prop()
  createdAt: Date;
}

export const UrlSchema = SchemaFactory.createForClass(Url);