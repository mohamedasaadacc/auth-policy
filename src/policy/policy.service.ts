import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Policy, PolicyDocument } from './policy.schema';
import { ConditionService } from './condition.service';

@Injectable()
export class PolicyService {
  constructor(
    @InjectModel(Policy.name) private policyModel: Model<PolicyDocument>,
    private readonly conditionService: ConditionService,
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
    for (const condition of conditions) {
      const result = await this.conditionService.evaluate(condition, context);
      if (!result) return false;
    }
    return true;
  }
}
