import { Injectable } from '@nestjs/common';
import { ConditionStrategy } from './condition-strategy.interface';
import { OperatorService } from '../operator.service';

/**
 * Example: Time-based condition strategy
 * Allows checking conditions based on current time
 * 
 * Usage:
 * {
 *   type: 'time',
 *   field: 'hour', // hour, minute, dayOfWeek, etc.
 *   operator: 'between',
 *   value: [9, 17] // Between 9 AM and 5 PM
 * }
 */
@Injectable()
export class TimeConditionStrategy implements ConditionStrategy {
  constructor(private readonly operatorService: OperatorService) {}

  async evaluate(condition: any, context: any): Promise<boolean> {
    const now = new Date();
    let fieldValue: any;

    switch (condition.field) {
      case 'hour':
        fieldValue = now.getHours();
        break;
      case 'minute':
        fieldValue = now.getMinutes();
        break;
      case 'dayOfWeek':
        fieldValue = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
        break;
      case 'dayOfMonth':
        fieldValue = now.getDate();
        break;
      case 'month':
        fieldValue = now.getMonth() + 1; // 1-12
        break;
      default:
        throw new Error(`Unsupported time field: ${condition.field}`);
    }

    return this.operatorService.apply(fieldValue, condition.operator, condition.value);
  }

  getType(): string {
    return 'time';
  }
}
