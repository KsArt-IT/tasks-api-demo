// src/letters/letters-queue.module.ts
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { env } from '../env.js';

export const LETTERS = 'letters';
export type Letter = { userId: string };

@Module({
  imports: [
    BullModule.forRootAsync({ useFactory: () => ({ connection: { url: env().REDIS_URL } }) }),
    BullModule.registerQueueAsync({
      name: LETTERS,
      useFactory: () => ({
        connection: { url: env().REDIS_URL, enableOfflineQueue: false },
        defaultJobOptions: {
          attempts: 5,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: { count: 1000 },
          removeOnFail: { age: 7 * 24 * 3600 },
        },
      }),
    }),
  ],
  exports: [BullModule],
})
export class LettersQueueModule {}
