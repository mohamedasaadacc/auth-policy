import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PolicyDocument = Policy & Document;

@Schema({ timestamps: true })
export class Policy {
  @Prop({ required: true })
  name: string; // اسم البوليصة (مثلاً TransferPolicy)

  @Prop({ required: true })
  feature: string; // اسم الميزة (transfer, scan, upload...)

  @Prop({ required: true })
  action: string; // الفعل (create, read, update, delete, custom مثل execute)

  @Prop({ default: 'global', enum: ['global', 'tenant'] })
  scope: string; // global = ينطبق على الكل, tenant = خاص بتيـنانت

  @Prop()
  tenantId?: string; // في حالة scope = tenant

  @Prop({ default: 'allow', enum: ['allow', 'deny'] })
  effect: string; // allow أو deny

  @Prop({
    type: [
      {
        type: {
          type: String,
          required: true,
          enum: ['context', 'db', 'service'],
        },
        status: {
          type: String,
          enum: ['active', 'inactive', 'draft'],
          default: 'active',
        }, // 👈 جديد
        field: { type: String }, // for context & db & service
        operator: { type: String, required: true },
        value: { type: {} }, // flexible (string, number, bool, array)

        // for db
        collection: { type: String },
        lookupField: { type: String },
        validFrom: { type: Date }, // 👈 الشرط يبدأ يشتغل من
        validTo: { type: Date },
        // for service
        serviceUrl: { type: String },
        method: {
          type: String,
          enum: ['GET', 'POST', 'PUT', 'DELETE'],
          default: 'POST',
        },
        payload: { type: {} },
      },
    ],
    default: [],
  })
  conditions: any[];

  @Prop({ default: 1 })
  priority: number; // علشان لو فيه تضارب بين سياسات متعددة
}

export const PolicySchema = SchemaFactory.createForClass(Policy);
