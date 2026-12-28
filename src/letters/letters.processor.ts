// src/letters/letters.processor.ts
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { env } from '../env.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { type Letter, LETTERS } from './letters-queue.module.js';

@Processor(LETTERS, { concurrency: 5 })
export class LettersProcessor extends WorkerHost {
  private readonly logger = new Logger(LettersProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<Letter>): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: job.data.userId } });
    if (!user) return;
    const response = await fetch(`${env().MAIL_URL}/api/v1/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        From: { Email: 'hello@tasks.example' },
        To: [{ Email: user.email }],
        Subject: 'Welcome',
        Text: 'Your task tracker is ready.',
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Mail service answered ${response.status}`);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<Letter>) {
    this.logger.log({ message: 'Letter is sent', jobId: job.id, attempt: job.attemptsMade });
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<Letter> | undefined, error: Error) {
    this.logger.warn({ message: error.message, jobId: job?.id, attempt: job?.attemptsMade });
  }
}
