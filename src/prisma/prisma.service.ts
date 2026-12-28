// src/prisma/prisma.service.ts
import { Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from '../env.js';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnApplicationShutdown {
  constructor() {
    super({ adapter: new PrismaPg({ connectionString: env().DATABASE_URL, connectionTimeoutMillis: 3000 }) });
  }

  async onApplicationShutdown() {
    await this.$disconnect();
  }
}
