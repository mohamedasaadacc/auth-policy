import { Injectable } from '@nestjs/common';
import { OperatorStrategy } from './strategies/operator-strategy.interface';

@Injectable()
export class OperatorService {
  private strategies = new Map<string, OperatorStrategy>();

  registerStrategy(strategy: OperatorStrategy): void {
    this.strategies.set(strategy.getOperator(), strategy);
  }

  apply(fieldValue: any, operator: string, expected: any): boolean {
    const strategy = this.strategies.get(operator);
    if (!strategy) {
      throw new Error(`Unsupported operator: ${operator}`);
    }
    return strategy.apply(fieldValue, expected);
  }

  getSupportedOperators(): string[] {
    return Array.from(this.strategies.keys());
  }
}
