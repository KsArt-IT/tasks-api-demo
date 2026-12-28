// src/logging/app-logger.ts
import { Injectable, type LoggerService } from '@nestjs/common';
import { context } from './context.js';

const LEVELS = ['verbose', 'debug', 'log', 'warn', 'error', 'fatal'] as const;
type Level = (typeof LEVELS)[number];

@Injectable()
export class AppLogger implements LoggerService {
  readonly #min = Math.max(LEVELS.indexOf((process.env.LOG_LEVEL ?? 'log') as Level), 0);

  verbose = (message: unknown, ...rest: unknown[]) => this.#write('verbose', message, rest);
  debug = (message: unknown, ...rest: unknown[]) => this.#write('debug', message, rest);
  log = (message: unknown, ...rest: unknown[]) => this.#write('log', message, rest);
  warn = (message: unknown, ...rest: unknown[]) => this.#write('warn', message, rest);
  error = (message: unknown, ...rest: unknown[]) => this.#write('error', message, rest);
  fatal = (message: unknown, ...rest: unknown[]) => this.#write('fatal', message, rest);

  #write(level: Level, message: unknown, rest: unknown[]): void {
    if (LEVELS.indexOf(level) < this.#min) return;
    const fields =
      message instanceof Error
        ? { message: message.message, stack: message.stack }
        : typeof message === 'object'
          ? message
          : { message };
    const line = { time: new Date().toISOString(), level, from: rest.at(-1), ...context.getStore(), ...fields };
    process.stdout.write(`${JSON.stringify(line)}\n`);
  }
}
