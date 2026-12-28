// src/worker.ts
import { NestFactory } from '@nestjs/core';
import { env } from './env.js';
import { AppLogger } from './logging/app-logger.js';
import { WorkerModule } from './worker.module.js';

env();
const app = await NestFactory.createApplicationContext(WorkerModule, { bufferLogs: true });
app.useLogger(app.get(AppLogger));
app.enableShutdownHooks();
