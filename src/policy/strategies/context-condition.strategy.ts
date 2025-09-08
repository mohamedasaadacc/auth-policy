import { Injectable } from '@nestjs/common';
import { ConditionStrategy } from './condition-strategy.interface';
import { OperatorService } from '../operator.service';

@Injectable()
export class ContextConditionStrategy implements ConditionStrategy {
  constructor(private readonly operatorService: OperatorService) {}

  async evaluate(condition: any, context: any): Promise<boolean> {
    const fieldValue = this.extractValue(context, condition.field);
    return this.operatorService.apply(fieldValue, condition.operator, condition.value);
  }

  getType(): string {
    return 'context';
  }

  private extractValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }
}
