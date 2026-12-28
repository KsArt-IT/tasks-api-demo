// src/app.module.ts
import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { HealthController } from './health/health.controller.js';
import { LoggingModule } from './logging/logging.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { TasksModule } from './tasks/tasks.module.js';

@Module({
  imports: [LoggingModule, PrismaModule, AuthModule, TasksModule],
  controllers: [HealthController],
})
export class AppModule {}
