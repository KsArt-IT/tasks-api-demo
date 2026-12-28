// src/letters/letters.processor.spec.ts
import type { Job } from 'bullmq';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { Letter } from './letters-queue.module.js';
import { LettersProcessor } from './letters.processor.js';

describe('LettersProcessor', () => {
  const findUnique = vi.fn();
  const fetchMock = vi.fn();
  const processor = new LettersProcessor({ user: { findUnique } } as unknown as PrismaService);
  const job = { data: { userId: '1' } } as Job<Letter>;

  beforeEach(() => {
    vi.stubEnv('DATABASE_URL', 'postgresql://localhost/none');
    vi.stubEnv('REDIS_URL', 'redis://localhost');
    vi.stubEnv('MAIL_URL', 'http://mail.test');
    vi.stubEnv('JWT_SECRET', 'only-for-tests-0123456789-abcdefgh');
    vi.stubGlobal('fetch', fetchMock);
    findUnique.mockResolvedValue({ id: '1', email: 'anna@example.com' });
  });
  afterEach(() => {
    vi.resetAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('sends the letter to the current address', async () => {
    fetchMock.mockResolvedValue(new Response('{}'));
    await processor.process(job);
    expect(fetchMock.mock.calls[0][0]).toBe('http://mail.test/api/v1/send');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).To).toEqual([{ Email: 'anna@example.com' }]);
  });

  it('throws when the mail service is down, so the queue repeats', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 503 }));
    await expect(processor.process(job)).rejects.toThrow('503');
  });

  it('does nothing when the user is already removed', async () => {
    findUnique.mockResolvedValue(null);
    await processor.process(job);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
