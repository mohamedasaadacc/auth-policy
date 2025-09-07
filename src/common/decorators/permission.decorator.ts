import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'permission';

export const RequirePermission = (feature: string, action: string) =>
  SetMetadata('feature', feature) && SetMetadata('action', action);
