import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConditionStrategy } from './condition-strategy.interface';
import { OperatorService } from '../operator.service';
import { Policy, PolicyDocument } from '../policy.schema';

@Injectable()
export class DatabaseConditionStrategy implements ConditionStrategy {
  constructor(
    @InjectModel(Policy.name) private policyModel: Model<PolicyDocument>,
    private readonly operatorService: OperatorService,
  ) {}

  async evaluate(condition: any, context: any): Promise<boolean> {
    const collection = this.policyModel.db.collection(condition.collection);
    const lookupValue = this.extractValue(context, condition.lookupField);

    const doc = await collection.findOne({ _id: lookupValue });
    if (!doc) return false;

    const fieldValue = this.extractValue(doc, condition.field);
    return this.operatorService.apply(fieldValue, condition.operator, condition.value);
  }

  getType(): string {
    return 'db';
  }

  private extractValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }
}
