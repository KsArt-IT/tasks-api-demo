// src/auth/roles.guard.spec.ts
import { type ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { type Actor, Roles } from './decorators.js';
import { RolesGuard } from './roles.guard.js';

class Routes {
  @Roles('admin')
  closed(this: void) {}

  open(this: void) {}
}

function contextFor(handler: () => void, role: Actor['role']) {
  return {
    getHandler: () => handler,
    getClass: () => Routes,
    switchToHttp: () => ({ getRequest: () => ({ user: { id: '1', role } }) }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());
  const { closed, open } = Routes.prototype;

  it('lets the admin in', () => {
    expect(guard.canActivate(contextFor(closed, 'admin'))).toBe(true);
  });

  it('stops a user', () => {
    expect(() => guard.canActivate(contextFor(closed, 'user'))).toThrow(ForbiddenException);
  });

  it('lets everyone in when there is no mark', () => {
    expect(guard.canActivate(contextFor(open, 'user'))).toBe(true);
  });
});
