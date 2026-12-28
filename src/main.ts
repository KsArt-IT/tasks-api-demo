// src/main.ts
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';
import { env } from './env.js';
import { AppLogger } from './logging/app-logger.js';

const { PORT } = env();
const app = await NestFactory.create(AppModule, { bufferLogs: true });
const logger = app.get(AppLogger);
app.useLogger(logger);
process.on('uncaughtException', (error) => {
  logger.fatal(error, 'Process');
  process.exit(1);
});
configureApp(app);

const docs = new DocumentBuilder().setTitle('Tasks API').setVersion('1.0').addBearerAuth().build();
SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, docs));

await app.listen(PORT);
