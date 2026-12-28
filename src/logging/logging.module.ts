// src/logging/logging.module.ts
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AppLogger } from './app-logger.js';
import { ErrorsFilter } from './errors.filter.js';

@Module({
  providers: [AppLogger, { provide: APP_FILTER, useClass: ErrorsFilter }],
  exports: [AppLogger],
})
export class LoggingModule {}
