// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';
import { env } from './env.js';

const { PORT } = env();
const app = await NestFactory.create(AppModule);
configureApp(app);
await app.listen(PORT);
