export interface OperatorStrategy {
  apply(fieldValue: any, expected: any): boolean;
  getOperator(): string;
}
