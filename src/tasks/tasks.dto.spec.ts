// src/tasks/tasks.dto.spec.ts
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ListTasksDto } from './tasks.dto.js';

it.each([
  { query: {}, wrong: [] },
  { query: { page: '2', limit: '100', done: 'false' }, wrong: [] },
  { query: { page: '0' }, wrong: ['page'] },
  { query: { limit: '101' }, wrong: ['limit'] },
  { query: { done: '1' }, wrong: ['done'] },
])('$query → $wrong', async ({ query, wrong }) => {
  const errors = await validate(plainToInstance(ListTasksDto, query));
  expect(errors.map((error) => error.property)).toEqual(wrong);
});

it('turns text into values', () => {
  expect(plainToInstance(ListTasksDto, { page: '2', done: 'false' })).toEqual({ page: 2, limit: 20, done: false });
});
