import { Controller, Post, UseGuards } from '@nestjs/common';
import { PermissionGuard } from './common/guards/permission.guard';
import { PolicyGuard } from './common/guards/policy.guard';
import { RequirePermission } from './common/decorators/permission.decorator';
import { CheckAccess } from './common/decorators/policy.decorator';

@Controller('transfer')
export class TransferController {
  @Post()
  @CheckAccess('transfer', 'execute')
  @RequirePermission('transfer', 'execute')
  @UseGuards(PermissionGuard, PolicyGuard)
  async transfer() {
    return { message: 'Transfer executed successfully' };
  }
}
