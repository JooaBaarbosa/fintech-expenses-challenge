import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  const config = app.get(ConfigService);
  app.enableCors({
    origin: config.getOrThrow<string>('CORS_ORIGIN').split(','),
  });
  await app.listen(config.getOrThrow<number>('PORT'));
}

void bootstrap();
