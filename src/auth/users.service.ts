// src/auth/users.service.ts
import { randomUUID } from 'node:crypto';
import { ConflictException, Injectable } from '@nestjs/common';
import argon2 from 'argon2';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Actor } from './decorators.js';

@Injectable()
export class UsersService {
  readonly #fakeHash = argon2.hash(randomUUID());

  constructor(private readonly prisma: PrismaService) {}

  async create(email: string, password: string): Promise<Actor> {
    const passwordHash = await argon2.hash(password);
    try {
      return await this.prisma.user.create({ data: { email, passwordHash }, select: { id: true, role: true } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Email is already used');
      }
      throw error;
    }
  }

  async check(email: string, password: string): Promise<Actor | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    const ok = await argon2.verify(user?.passwordHash ?? (await this.#fakeHash), password);
    return user && ok ? { id: user.id, role: user.role } : null;
  }

  findAll() {
    return this.prisma.user.findMany({ omit: { passwordHash: true }, orderBy: { createdAt: 'desc' }, take: 100 });
  }
}
