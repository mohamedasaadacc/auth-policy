import { Injectable } from '@nestjs/common';
import { OperatorStrategy } from './operator-strategy.interface';

@Injectable()
export class EqualsOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    return fieldValue === expected;
  }

  getOperator(): string {
    return 'eq';
  }
}

@Injectable()
export class NotEqualsOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    return fieldValue !== expected;
  }

  getOperator(): string {
    return 'neq';
  }
}

@Injectable()
export class InOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    return Array.isArray(expected) && expected.includes(fieldValue);
  }

  getOperator(): string {
    return 'in';
  }
}

@Injectable()
export class NotInOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    return Array.isArray(expected) && !expected.includes(fieldValue);
  }

  getOperator(): string {
    return 'nin';
  }
}

@Injectable()
export class GreaterThanOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    return fieldValue > expected;
  }

  getOperator(): string {
    return 'gt';
  }
}

@Injectable()
export class LessThanOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    return fieldValue < expected;
  }

  getOperator(): string {
    return 'lt';
  }
}

@Injectable()
export class GreaterThanOrEqualOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    return fieldValue >= expected;
  }

  getOperator(): string {
    return 'gte';
  }
}

@Injectable()
export class LessThanOrEqualOperatorStrategy implements OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean {
    return fieldValue <= expected;
  }

  getOperator(): string {
    return 'lte';
  }
}
