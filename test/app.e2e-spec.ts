// test/app.e2e-spec.ts
import { execFileSync } from 'node:child_process';
import { getQueueToken } from '@nestjs/bullmq';
import type { INestApplication } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Test } from '@nestjs/testing';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { RedisContainer, type StartedRedisContainer } from '@testcontainers/redis';
import type { Queue } from 'bullmq';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';
import { LETTERS } from '../src/letters/letters-queue.module.js';
import { AppLogger } from '../src/logging/app-logger.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Tasks API (e2e)', () => {
  let database: StartedPostgreSqlContainer;
  let redis: StartedRedisContainer;
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let queue: Queue;

  beforeAll(async () => {
    [database, redis] = await Promise.all([
      new PostgreSqlContainer('postgres:18-alpine').start(),
      new RedisContainer('redis:8.8-alpine').start(),
    ]);
    const DATABASE_URL = database.getConnectionUri();
    execFileSync('npx', ['prisma', 'migrate', 'deploy'], { env: { ...process.env, DATABASE_URL } });

    vi.stubEnv('DATABASE_URL', DATABASE_URL);
    vi.stubEnv('REDIS_URL', redis.getConnectionUrl());
    vi.stubEnv('MAIL_URL', 'http://mail.test');
    vi.stubEnv('JWT_SECRET', 'only-for-tests-0123456789-abcdefgh');
    vi.stubEnv('LOG_LEVEL', 'fatal');

    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();
    app = module.createNestApplication();
    app.useLogger(app.get(AppLogger));
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService);
    queue = app.get(getQueueToken(LETTERS));
  }, 60_000);

  beforeEach(async () => {
    await prisma.user.deleteMany();
    await queue.drain();
  });

  afterAll(async () => {
    await app?.close();
    await Promise.all([database?.stop(), redis?.stop()]);
  });

  const http = () => request(app.getHttpServer());

  async function login(name: string) {
    const data = { email: `${name}@example.com`, password: 'correct horse battery' };
    await http().post('/auth/register').send(data).expect(201);
    const { body } = await http().post('/auth/login').send(data).expect(200);
    return { Authorization: `Bearer ${body.accessToken}` };
  }

  it('is closed without a token', async () => {
    await http().get('/tasks').expect(401);
    await http().get('/health/ready').expect(200);
  });

  it('registers once and puts one letter into the queue', async () => {
    await login('anna');
    await http()
      .post('/auth/register')
      .send({ email: 'ANNA@example.com', password: 'correct horse battery' })
      .expect(409);
    expect(await queue.getWaitingCount()).toBe(1);
  });

  it('creates, changes and removes a task', async () => {
    const anna = await login('anna');
    const { body: task } = await http().post('/tasks').set(anna).send({ title: ' Buy milk ' }).expect(201);
    expect(task).toMatchObject({ title: 'Buy milk', done: false });

    await http().patch(`/tasks/${task.id}`).set(anna).send({ done: true }).expect(200);
    const { body: list } = await http().get('/tasks?done=true').set(anna).expect(200);
    expect(list).toMatchObject({ total: 1, page: 1, items: [{ id: task.id, done: true }] });

    await http().delete(`/tasks/${task.id}`).set(anna).expect(204);
    await http().get(`/tasks/${task.id}`).set(anna).expect(404);
  });

  it('hides tasks of other people', async () => {
    const [anna, boris] = [await login('anna'), await login('boris')];
    const { body: task } = await http().post('/tasks').set(anna).send({ title: 'Secret' }).expect(201);
    await http().get(`/tasks/${task.id}`).set(boris).expect(404);
    await http().patch(`/tasks/${task.id}`).set(boris).send({ done: true }).expect(404);
    await http().delete(`/tasks/${task.id}`).set(boris).expect(404);
    await http()
      .get(`/tasks/${task.id}`)
      .set(anna)
      .expect(200, { ...task });
  });

  it.each([{ title: '' }, { title: 'x'.repeat(201) }, { title: null }, { title: 'ok', ownerId: 'boris' }, {}])(
    'does not accept %j',
    async (body) => {
      const anna = await login('anna');
      await http().post('/tasks').set(anna).send(body).expect(400);
    },
  );

  it('shows users only to the admin', async () => {
    const anna = await login('anna');
    await http().get('/users').set(anna).expect(403);
    await prisma.user.update({ where: { email: 'anna@example.com' }, data: { role: 'admin' } });
    const { body } = await http()
      .post('/auth/login')
      .send({ email: 'anna@example.com', password: 'correct horse battery' });
    const { body: users } = await http().get('/users').set('Authorization', `Bearer ${body.accessToken}`).expect(200);
    expect(users).toEqual([
      { id: expect.any(String), email: 'anna@example.com', role: 'admin', createdAt: expect.any(String) },
    ]);
  });
});
