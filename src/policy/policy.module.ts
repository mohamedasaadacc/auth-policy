import { Module, OnModuleInit } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';
import { Policy, PolicySchema } from './policy.schema';
import { PolicyService } from './policy.service';
import { ConditionService } from './condition.service';
import { OperatorService } from './operator.service';

// Strategies
import { ContextConditionStrategy } from './strategies/context-condition.strategy';
import { DatabaseConditionStrategy } from './strategies/database-condition.strategy';
import { ServiceConditionStrategy } from './strategies/service-condition.strategy';

import {
  EqualsOperatorStrategy,
  NotEqualsOperatorStrategy,
  InOperatorStrategy,
  NotInOperatorStrategy,
  GreaterThanOperatorStrategy,
  LessThanOperatorStrategy,
  GreaterThanOrEqualOperatorStrategy,
  LessThanOrEqualOperatorStrategy,
} from './strategies/operator.strategies';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Policy.name, schema: PolicySchema }]),
    HttpModule,
  ],
  providers: [
    PolicyService,
    ConditionService,
    OperatorService,
    // Condition Strategies
    ContextConditionStrategy,
    DatabaseConditionStrategy,
    ServiceConditionStrategy,
    // Operator Strategies
    EqualsOperatorStrategy,
    NotEqualsOperatorStrategy,
    InOperatorStrategy,
    NotInOperatorStrategy,
    GreaterThanOperatorStrategy,
    LessThanOperatorStrategy,
    GreaterThanOrEqualOperatorStrategy,
    LessThanOrEqualOperatorStrategy,
  ],
  exports: [PolicyService],
})
export class PolicyModule implements OnModuleInit {
  constructor(
    private readonly conditionService: ConditionService,
    private readonly operatorService: OperatorService,
    // Condition Strategies
    private readonly contextStrategy: ContextConditionStrategy,
    private readonly databaseStrategy: DatabaseConditionStrategy,
    private readonly serviceStrategy: ServiceConditionStrategy,
    // Operator Strategies
    private readonly eqStrategy: EqualsOperatorStrategy,
    private readonly neqStrategy: NotEqualsOperatorStrategy,
    private readonly inStrategy: InOperatorStrategy,
    private readonly ninStrategy: NotInOperatorStrategy,
    private readonly gtStrategy: GreaterThanOperatorStrategy,
    private readonly ltStrategy: LessThanOperatorStrategy,
    private readonly gteStrategy: GreaterThanOrEqualOperatorStrategy,
    private readonly lteStrategy: LessThanOrEqualOperatorStrategy,
  ) {}

  onModuleInit() {
    // Register condition strategies
    this.conditionService.registerStrategy(this.contextStrategy);
    this.conditionService.registerStrategy(this.databaseStrategy);
    this.conditionService.registerStrategy(this.serviceStrategy);

    // Register operator strategies
    this.operatorService.registerStrategy(this.eqStrategy);
    this.operatorService.registerStrategy(this.neqStrategy);
    this.operatorService.registerStrategy(this.inStrategy);
    this.operatorService.registerStrategy(this.ninStrategy);
    this.operatorService.registerStrategy(this.gtStrategy);
    this.operatorService.registerStrategy(this.ltStrategy);
    this.operatorService.registerStrategy(this.gteStrategy);
    this.operatorService.registerStrategy(this.lteStrategy);
  }
}
