import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Permission extends Document {
  @Prop({ required: true })
  feature: string;
  // "transfer", "scan", "user", "notification"

  @Prop({ required: true })
  action: string;
  // "read", "create", "update", "delete", "execute"

  @Prop()
  description?: string;
}

export const PermissionSchema = SchemaFactory.createForClass(Permission);
