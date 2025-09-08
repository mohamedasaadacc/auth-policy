export interface ConditionStrategy {
  evaluate(condition: any, context: any): Promise<boolean>;
  getType(): string;
}
