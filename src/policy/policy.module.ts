import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Policy, PolicySchema } from './policy.schema';
import { PolicyService } from './policy.service';
import { HttpModule } from '@nestjs/axios';
@Module({
  imports: [MongooseModule.forFeature([{ name: Policy.name, schema: PolicySchema }]), HttpModule],
  providers: [PolicyService],
  exports: [PolicyService],
})
export class PolicyModule {}
