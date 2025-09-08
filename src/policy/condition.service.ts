import { Injectable } from '@nestjs/common';
import { ConditionStrategy } from './strategies/condition-strategy.interface';

@Injectable()
export class ConditionService {
  private strategies = new Map<string, ConditionStrategy>();

  registerStrategy(strategy: ConditionStrategy): void {
    this.strategies.set(strategy.getType(), strategy);
  }

  async evaluate(condition: any, context: any): Promise<boolean> {
    // Check condition status and validity
    if (condition.status && condition.status !== 'active') {
      return false; // Skip inactive or draft conditions
    }

    const now = new Date();
    if (condition.validFrom && now < new Date(condition.validFrom)) {
      return false; // Condition not yet valid
    }
    if (condition.validTo && now > new Date(condition.validTo)) {
      return false; // Condition expired
    }

    const strategy = this.strategies.get(condition.type);
    if (!strategy) {
      throw new Error(`Unknown condition type: ${condition.type}`);
    }

    return strategy.evaluate(condition, context);
  }

  getSupportedTypes(): string[] {
    return Array.from(this.strategies.keys());
  }
}
