import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Role } from '../role/role.schema';
import { User } from '../user/user.schema';
import { Policy } from '../policy/policy.schema';
import { Permission } from '../permission/permission.schema';

@Injectable()
export class SeederService implements OnModuleInit {
  constructor(
    @InjectModel(Role.name) private roleModel: Model<Role>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Policy.name) private policyModel: Model<Policy>,
    @InjectModel(Permission.name) private permissionModel: Model<Permission>,
  ) {}

  async onModuleInit() {
    console.log('🌱 Running seeder...');

    // 🧹 Clear old data
    await this.roleModel.deleteMany({});
    await this.userModel.deleteMany({});
    await this.policyModel.deleteMany({});
    await this.permissionModel.deleteMany({});

    // 📌 Permissions
    const permissions = await this.permissionModel.insertMany([
      { feature: 'user', action: 'manage', description: 'Manage users' },
      { feature: 'transfer', action: 'execute', description: 'Execute transfers' },
      { feature: 'scan', action: 'execute', description: 'Execute scans' },
      { feature: 'delete', action: 'execute', description: 'Delete entities' },
    ]);

    const [manageUser, transferExec, scanExec, deleteExec] = permissions;

    // 🔑 Roles with permissions
    const adminRole = await this.roleModel.create({
      name: 'admin',
      permissions: [manageUser._id, transferExec._id, scanExec._id],
    });

    const tellerRole = await this.roleModel.create({
      name: 'teller',
      permissions: [transferExec._id, scanExec._id],
    });

    // 👤 Users
    const userType1 = await this.userModel.create({
      username: 'alice',
      userType: 'usertype1',
      role: tellerRole._id,
      tenantId: 'tenantA',
    });

    const userType2 = await this.userModel.create({
      username: 'bob',
      userType: 'usertype2',
      role: tellerRole._id,
      tenantId: 'tenantA',
    });

    const userType3 = await this.userModel.create({
      username: 'charlie',
      userType: 'usertype3',
      role: tellerRole._id,
      tenantId: 'tenantB',
    });

    const superAdmin = await this.userModel.create({
      username: 'superadmin',
      userType: 'system',
      role: adminRole._id,
    });

    // 📜 Policies
    await this.policyModel.insertMany([
      {
        name: 'Transfer from usertype1 to usertype2',
        feature: 'transfer',
        action: 'execute',
        scope: 'tenant',
        tenantId: 'tenantA',
        effect: 'allow',
        priority: 10,
        conditions: [
          {
            type: 'context',
            status: 'active',
            field: 'user.userType',
            operator: 'eq',
            value: 'usertype1',
          },
          {
            type: 'context',
            status: 'active',
            field: 'body.targetUserType',
            operator: 'eq',
            value: 'usertype2',
          },
          {
            type: 'context',
            status: 'active',
            field: 'body.amount',
            operator: 'lte',
            value: 1000,
            validFrom: new Date('2025-09-01T00:00:00Z'),
            validTo: new Date('2025-09-30T23:59:59Z'),
          },
        ],
      },
      {
        name: 'Scan only specific QR types',
        feature: 'scan',
        action: 'execute',
        scope: 'tenant',
        tenantId: 'tenantB',
        effect: 'allow',
        priority: 5,
        conditions: [
          {
            type: 'context',
            status: 'active',
            field: 'user.userType',
            operator: 'eq',
            value: 'usertype3',
          },
          {
            type: 'context',
            status: 'active',
            field: 'body.qrType',
            operator: 'in',
            value: ['voucher', 'ticket'],
          },
        ],
      },
      {
        name: 'Block teller from deleting anything',
        feature: 'delete',
        action: 'execute',
        scope: 'global',
        effect: 'deny',
        priority: 20,
        conditions: [
          {
            type: 'context',
            status: 'active',
            field: 'user.role.name',
            operator: 'eq',
            value: 'teller',
          },
        ],
      },
      {
        name: 'Extra check using DB lookup',
        feature: 'transfer',
        action: 'execute',
        scope: 'tenant',
        tenantId: 'tenantA',
        effect: 'allow',
        priority: 8,
        conditions: [
          {
            type: 'db',
            status: 'active',
            collection: 'accounts',
            lookupField: 'body.accountId',
            field: 'status',
            operator: 'eq',
            value: 'active',
          },
        ],
      },
      {
        name: 'External service validation',
        feature: 'transfer',
        action: 'execute',
        scope: 'global',
        effect: 'allow',
        priority: 7,
        conditions: [
          {
            type: 'service',
            status: 'active',
            serviceUrl: 'http://notification-service/validateUserRole',
            method: 'POST',
            payload: { userId: '{{user._id}}' },
            field: 'isAllowed',
            operator: 'eq',
            value: true,
          },
        ],
      },
    ]);

    console.log('🌱 Seeder finished!');
  }
}
