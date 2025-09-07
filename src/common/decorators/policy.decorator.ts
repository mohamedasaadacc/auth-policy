import { SetMetadata } from '@nestjs/common';

export const POLICY_FEATURE_KEY = 'policyFeature';
export const POLICY_ACTION_KEY = 'policyAction';

export const CheckAccess = (feature: string, action: string) =>
  SetMetadata(POLICY_FEATURE_KEY, feature) &&
  SetMetadata(POLICY_ACTION_KEY, action);
