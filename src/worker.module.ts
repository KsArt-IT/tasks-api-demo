// src/worker.module.ts
import { Module } from '@nestjs/common';
import { LettersQueueModule } from './letters/letters-queue.module.js';
import { LettersProcessor } from './letters/letters.processor.js';
import { AppLogger } from './logging/app-logger.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [PrismaModule, LettersQueueModule],
  providers: [AppLogger, LettersProcessor],
})
export class WorkerModule {}
