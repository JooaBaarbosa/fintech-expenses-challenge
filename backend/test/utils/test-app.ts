import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { PrismaService } from '../../src/prisma/prisma.service';

export async function createTestApp(): Promise<{
  app: INestApplication;
  prisma: PrismaService;
}> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return { app, prisma: app.get(PrismaService) };
}

export async function resetDatabase(prisma: PrismaService): Promise<void> {
  await prisma.$executeRawUnsafe(
    'TRUNCATE "Transaction", "Category", "User" CASCADE',
  );
}

export interface TestUser {
  token: string;
  userId: string;
}

export async function registerAndLogin(
  app: INestApplication,
  overrides: Partial<{ name: string; email: string; password: string }> = {},
): Promise<TestUser> {
  const payload = {
    name: 'Test User',
    email: `user-${randomUUID()}@test.dev`,
    password: 'Password123',
    ...overrides,
  };
  const response = await request(app.getHttpServer())
    .post('/auth/register')
    .send(payload)
    .expect(201);
  const body = response.body as {
    data: { accessToken: string; user: { id: string } };
  };
  return { token: body.data.accessToken, userId: body.data.user.id };
}
