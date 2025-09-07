import { Module } from '@nestjs/common';
import { TransferController } from './app.controller';
import { AppService } from './app.service';
import { PolicyModule } from './policy/policy.module';
import { UserModule } from './user/user.module';
import { RoleModule } from './role/role.module';
import { MongooseModule } from '@nestjs/mongoose';
import { SeederModule } from './seeder/seeder.module';
import { PermissionModule } from './permission/permission.module';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost:27017/policydb'),
    PolicyModule,
    UserModule,
    RoleModule,
    SeederModule,
    PermissionModule,
  ],
  controllers: [TransferController],
  providers: [AppService],
})
export class AppModule {}
