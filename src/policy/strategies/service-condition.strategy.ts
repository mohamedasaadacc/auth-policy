import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import { ConditionStrategy } from './condition-strategy.interface';
import { OperatorService } from '../operator.service';

@Injectable()
export class ServiceConditionStrategy implements ConditionStrategy {
  constructor(
    private readonly httpService: HttpService,
    private readonly operatorService: OperatorService,
  ) {}

  async evaluate(condition: any, context: any): Promise<boolean> {
    const payload = this.interpolatePayload(condition.payload, context);

    const response = await lastValueFrom(
      this.httpService.request({
        url: condition.serviceUrl,
        method: condition.method || 'POST',
        data: payload,
      }),
    );

    if (!response || !response.data) return false;

    const fieldValue = this.extractValue(response.data, condition.field);
    return this.operatorService.apply(fieldValue, condition.operator, condition.value);
  }

  getType(): string {
    return 'service';
  }

  private extractValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }

  private interpolatePayload(payload: any, context: any) {
    const strPayload = JSON.stringify(payload);
    const interpolated = strPayload.replace(
      /{{(.*?)}}/g,
      (_, match) => this.extractValue(context, match.trim()) ?? '',
    );
    return JSON.parse(interpolated);
  }
}
