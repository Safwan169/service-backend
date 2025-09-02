import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getAppInfo() {
    return {
      name: 'Service Backend',
      version: '1.0.0',
      description: 'Enterprise-level NestJS backend service',
      status: 'running',
      timestamp: new Date().toISOString(),
    };
  }
}
