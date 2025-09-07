import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
  } from '@nestjs/common';
  import { Reflector } from '@nestjs/core';
  import { PERMISSION_KEY } from '../decorators/permission.decorator';
  import { User } from '../../user/user.schema';
  
  @Injectable()
  export class PermissionGuard implements CanActivate {
    constructor(private reflector: Reflector) {}
  
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const requiredPermission = this.reflector.get<string>(
        PERMISSION_KEY,
        context.getHandler(),
      );
  
      if (!requiredPermission) {
        return true; // مفيش requirement
      }
  
      const request = context.switchToHttp().getRequest();
      const user: User | any = request.user;
  
      if (!user?.role?.permissions) {
        throw new ForbiddenException('User has no permissions assigned');
      }
  
      // دور على الـ permission المطلوب في role.permissions
      const hasPermission = user.role.permissions.some(
        (perm: any) =>
          `${perm.feature}.${perm.action}`.toLowerCase() ===
          requiredPermission.toLowerCase(),
      );
  
      if (!hasPermission) {
        throw new ForbiddenException(
          `Missing permission: ${requiredPermission}`,
        );
      }
  
      return true;
    }
  }
  