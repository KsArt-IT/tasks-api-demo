// src/logging/request-log.ts
import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { context } from './context.js';

const logger = new Logger('Request');

export function requestLog(req: Request, res: Response, next: NextFunction): void {
  const requestId = randomUUID();
  const start = performance.now();
  res.set('X-Request-Id', requestId);

  context.run({ requestId }, () => {
    res.on('close', () => {
      const path = req.originalUrl.split('?')[0];
      if (path.startsWith('/health')) return;
      const ms = Math.round(performance.now() - start);
      logger.log({ requestId, method: req.method, path, status: res.statusCode, ms });
    });
    next();
  });
}
