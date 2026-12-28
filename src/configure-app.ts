// src/configure-app.ts
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { requestLog } from './logging/request-log.js';

export function configureApp(app: INestApplication): void {
  app.use(requestLog);
  app.use(helmet());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.enableShutdownHooks();
}
