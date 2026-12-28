// src/tasks/tasks.controller.ts
import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { type Actor, CurrentUser } from '../auth/decorators.js';
import { ListTasksDto, NewTaskDto, UpdateTaskDto } from './tasks.dto.js';
import { TasksService } from './tasks.service.js';

@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Post()
  create(@CurrentUser() user: Actor, @Body() data: NewTaskDto) {
    return this.tasks.create(user, data.title);
  }

  @Get()
  findMany(@CurrentUser() user: Actor, @Query() query: ListTasksDto) {
    return this.tasks.findMany(user, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: Actor, @Param('id', ParseUUIDPipe) id: string) {
    return this.tasks.findOne(user, id);
  }

  @Patch(':id')
  update(@CurrentUser() user: Actor, @Param('id', ParseUUIDPipe) id: string, @Body() data: UpdateTaskDto) {
    return this.tasks.update(user, id, data);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: Actor, @Param('id', ParseUUIDPipe) id: string) {
    return this.tasks.remove(user, id);
  }
}
