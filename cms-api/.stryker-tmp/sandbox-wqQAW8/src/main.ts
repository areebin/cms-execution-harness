// @ts-nocheck
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';

import { AppModule, runtimeConfig } from './composition/app.module.js';

async function bootstrap(): Promise<void> {
  const application = await NestFactory.create(AppModule);
  application.enableShutdownHooks();
  await application.listen(runtimeConfig.port, '0.0.0.0');
}

void bootstrap();
