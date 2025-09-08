import { Injectable } from '@nestjs/common';
import { OperatorStrategy } from './operator-strategy.interface';

/**
 * Example: Additional operator strategies
 */

@Injectable()
export class BetweenOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    if (!Array.isArray(expected) || expected.length !== 2) {
      throw new Error('Between operator requires an array with exactly 2 values [min, max]');
    }
    const [min, max] = expected;
    return fieldValue >= min && fieldValue <= max;
  }

  getOperator(): string {
    return 'between';
  }
}

@Injectable()
export class ContainsOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    if (typeof fieldValue !== 'string') {
      return false;
    }
    return fieldValue.toLowerCase().includes(expected.toLowerCase());
  }

  getOperator(): string {
    return 'contains';
  }
}

@Injectable()
export class StartsWithOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    if (typeof fieldValue !== 'string') {
      return false;
    }
    return fieldValue.toLowerCase().startsWith(expected.toLowerCase());
  }

  getOperator(): string {
    return 'startsWith';
  }
}

@Injectable()
export class RegexOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    if (typeof fieldValue !== 'string') {
      return false;
    }
    const regex = new RegExp(expected);
    return regex.test(fieldValue);
  }

  getOperator(): string {
    return 'regex';
  }
}
