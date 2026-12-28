// src/tasks/tasks.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import type { Actor } from '../auth/decorators.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ListTasksDto, UpdateTaskDto } from './tasks.dto.js';

const visible = (actor: Actor) => (actor.role === 'admin' ? {} : { ownerId: actor.id });

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  create(actor: Actor, title: string) {
    return this.prisma.task.create({ data: { title, ownerId: actor.id } });
  }

  async findMany(actor: Actor, { page, limit, done }: ListTasksDto) {
    const where = { ownerId: actor.id, done };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);
    return { items, total, page, limit };
  }

  async findOne(actor: Actor, id: string) {
    const task = await this.prisma.task.findFirst({ where: { id, ...visible(actor) } });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async update(actor: Actor, id: string, data: UpdateTaskDto) {
    const [task] = await this.prisma.task.updateManyAndReturn({ where: { id, ...visible(actor) }, data });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async remove(actor: Actor, id: string) {
    const { count } = await this.prisma.task.deleteMany({ where: { id, ...visible(actor) } });
    if (count === 0) throw new NotFoundException('Task not found');
  }
}
