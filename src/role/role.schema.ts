import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RoleDocument = Role & Document;

@Schema({ timestamps: true })
export class Role {
  @Prop({ required: true, unique: true })
  name: string; // admin, manager, teller...

  @Prop({ type: [String], default: [] })
  permissions: string[]; 
  /*
    ممكن role لوحده يبقى عنده permissions مباشرة 
    (بس احنا شغالين بسياسات فديه optional)
  */
}

export const RoleSchema = SchemaFactory.createForClass(Role);
