import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { lastValueFrom } from 'rxjs';
import { HttpService } from '@nestjs/axios';
import { Policy, PolicyDocument } from './policy.schema';

@Injectable()
export class PolicyService {
  constructor(
    @InjectModel(Policy.name) private policyModel: Model<PolicyDocument>,
    private readonly httpService: HttpService,
  ) {}

  async findPoliciesForAction(feature: string, action: string, tenantId?: string) {
    const scopeQuery: any[] = [{ scope: 'global' }];
    if (tenantId) scopeQuery.push({ scope: 'tenant', tenantId });

    return this.policyModel.find({
      action,
      feature,
      $or: scopeQuery,
    });
  }

  async evaluatePolicies(
    policies: PolicyDocument[],
    context: any,
  ): Promise<boolean> {
    for (const policy of policies) {
      const allConditionsPass = await this.evaluateConditions(
        policy.conditions,
        context,
      );
      if (allConditionsPass) return true;
      // if(allConditionsPass) {
        // return policy.effect === 'allow';
      // }
    }
    return false;
  }

  private async evaluateConditions(
    conditions: any[],
    context: any,
  ): Promise<boolean> {
    const now = new Date();
    for (const condition of conditions) {
      // ✅ تحقق من الـ status
      if (condition.status && condition.status !== 'active') {
        continue; // نتجاهل inactive أو draft
      }

      // ✅ تحقق من validFrom/validTo
      if (condition.validFrom && now < new Date(condition.validFrom)) {
        continue; // لسه الشرط مجاش وقته
      }
      if (condition.validTo && now > new Date(condition.validTo)) {
        continue; // الشرط انتهى وقته
      }
      let result = false;

      switch (condition.type) {
        case 'context':
          result = this.evaluateContextCondition(condition, context);
          break;
        case 'db':
          result = await this.evaluateDbCondition(condition, context);
          break;
        case 'service':
          result = await this.evaluateServiceCondition(condition, context);
          break;
        default:
          throw new Error(`Unknown condition type: ${condition.type}`);
      }

      if (!result) return false;
    }
    return true;
  }

  private evaluateContextCondition(condition: any, context: any): boolean {
    const fieldValue = this.extractValue(context, condition.field);
    return this.applyOperator(fieldValue, condition.operator, condition.value);
  }

  private async evaluateDbCondition(condition: any, context: any) {
    const collection = this.policyModel.db.collection(condition.collection);
    const lookupValue = this.extractValue(context, condition.lookupField);

    const doc = await collection.findOne({ _id: lookupValue });
    if (!doc) return false;

    const fieldValue = this.extractValue(doc, condition.field);
    return this.applyOperator(fieldValue, condition.operator, condition.value);
  }

  private async evaluateServiceCondition(condition: any, context: any) {
    const payload = this.interpolatePayload(condition.payload, context);

    const response = await lastValueFrom(
      this.httpService.request({
        url: condition.serviceUrl,
        method: condition.method || 'POST',
        data: payload,
      }),
    );

    if (!response || !response.data) return false;

    const fieldValue = this.extractValue(response.data, condition.field);
    return this.applyOperator(fieldValue, condition.operator, condition.value);
  }

  private extractValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }

  private interpolatePayload(payload: any, context: any) {
    const strPayload = JSON.stringify(payload);
    const interpolated = strPayload.replace(
      /{{(.*?)}}/g,
      (_, match) => this.extractValue(context, match.trim()) ?? '',
    );
    return JSON.parse(interpolated);
  }

  private applyOperator(fieldValue: any, operator: string, expected: any) {
    switch (operator) {
      case 'eq':
        return fieldValue === expected;
      case 'neq':
        return fieldValue !== expected;
      case 'in':
        return Array.isArray(expected) && expected.includes(fieldValue);
      case 'nin':
        return Array.isArray(expected) && !expected.includes(fieldValue);
      case 'gt':
        return fieldValue > expected;
      case 'lt':
        return fieldValue < expected;
      default:
        throw new Error(`Unsupported operator: ${operator}`);
    }
  }
}
