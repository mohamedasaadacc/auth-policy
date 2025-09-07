import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PolicyService } from '../../policy/policy.service';
import { POLICY_ACTION_KEY, POLICY_FEATURE_KEY } from '../decorators/policy.decorator';

@Injectable()
export class PolicyGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly policyService: PolicyService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();

    // tenantId هييجي من user أو header
    const tenantId = req.user?.tenantId || req.headers['x-tenant-id'];
    const feature = this.reflector.get<string>(
      POLICY_FEATURE_KEY,
      context.getHandler(),
    );
    const action = this.reflector.get<string>(
      POLICY_ACTION_KEY,
      context.getHandler(),
    );
    
    if (!feature || !action) return true;
    
    const policies = await this.policyService.findPoliciesForAction(
      feature,
      action,
      tenantId,
    );
    
    const allowed = await this.policyService.evaluatePolicies(policies, {
      user: req.user,
      params: req.params,
      body: req.body,
      query: req.query,
    });

    if (!allowed) {
      throw new ForbiddenException(
        `Access denied: Policy check failed for action "${action}"`,
      );
    }

    return true;
  }
}
