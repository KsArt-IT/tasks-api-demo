// src/letters/letters.service.ts
import { setTimeout as sleep } from 'node:timers/promises';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { type Letter, LETTERS } from './letters-queue.module.js';

@Injectable()
export class LettersService {
  private readonly logger = new Logger(LettersService.name);

  constructor(@InjectQueue(LETTERS) private readonly queue: Queue<Letter>) {}

  // a lost letter must not break the registration
  async welcome(userId: string): Promise<void> {
    const tooLong = sleep(2000, undefined, { ref: false }).then(() => {
      throw new Error('Queue is not available');
    });
    try {
      await Promise.race([this.queue.add('welcome', { userId }, { jobId: `welcome-${userId}` }), tooLong]);
    } catch (error) {
      this.logger.error(error);
    }
  }
}
