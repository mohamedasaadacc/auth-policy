import { Controller, Post, UseGuards } from '@nestjs/common';
import { PermissionGuard } from './common/guards/permission.guard';
import { PolicyGuard } from './common/guards/policy.guard';
import { RequirePermission } from './common/decorators/permission.decorator';

@Controller('transfer')
export class TransferController {
  @Post()
  @RequirePermission('transfer', 'execute')
  @UseGuards(PermissionGuard, PolicyGuard)
  async transfer() {
    return { message: 'Transfer executed successfully' };
  }
}
