// src/auth/auth.controller.ts
import { Body, Controller, Get, HttpCode, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ThrottlerGuard } from '@nestjs/throttler';
import { CredentialsDto } from './credentials.dto.js';
import { type Actor, CurrentUser, Public, Roles } from './decorators.js';
import { UsersService } from './users.service.js';

@Controller()
export class AuthController {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('auth/register')
  register(@Body() data: CredentialsDto) {
    return this.users.create(data.email, data.password);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('auth/login')
  @HttpCode(200)
  async login(@Body() data: CredentialsDto) {
    const user = await this.users.check(data.email, data.password);
    if (!user) throw new UnauthorizedException('Wrong email or password');
    return { accessToken: await this.jwt.signAsync({ sub: user.id, role: user.role }) };
  }

  @Get('me')
  me(@CurrentUser() user: Actor) {
    return user;
  }

  @Roles('admin')
  @Get('users')
  findUsers() {
    return this.users.findAll();
  }
}
