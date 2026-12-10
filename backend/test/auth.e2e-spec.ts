import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import {
  createTestApp,
  registerAndLogin,
  resetDatabase,
} from './utils/test-app';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  const ana = { name: 'Ana', email: 'ana@mail.com', password: 'Password123' };

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
  });

  afterAll(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  it('registers a user and returns a token without the password hash', async () => {
    const res = await http().post('/auth/register').send(ana).expect(201);
    expect(typeof res.body.data.accessToken).toBe('string');
    expect(res.body.data.user.email).toBe('ana@mail.com');
    expect(res.body.data.user.name).toBe('Ana');
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('rejects a duplicate email regardless of case and whitespace', async () => {
    await http().post('/auth/register').send(ana).expect(201);
    const res = await http()
      .post('/auth/register')
      .send({ ...ana, email: ' Ana@Mail.com ' })
      .expect(409);
    expect(res.body.message).toBe('Email already registered');
  });

  it('rejects invalid register payload with 400 and field messages', async () => {
    const res = await http()
      .post('/auth/register')
      .send({ email: 'nope', password: '123' })
      .expect(400);
    expect(Array.isArray(res.body.message)).toBe(true);
    const messages = (res.body.message as string[]).join(' ');
    expect(messages).toMatch(/email/);
    expect(messages).toMatch(/password/);
    expect(messages).toMatch(/name/);
  });

  it('logs in case-insensitively', async () => {
    await http().post('/auth/register').send(ana).expect(201);
    const res = await http()
      .post('/auth/login')
      .send({ email: 'ANA@mail.com', password: ana.password })
      .expect(200);
    expect(typeof res.body.data.accessToken).toBe('string');
    expect(res.body.data.user.email).toBe('ana@mail.com');
  });

  it('returns 401 for wrong password with a generic message', async () => {
    await http().post('/auth/register').send(ana).expect(201);
    const wrongPassword = await http()
      .post('/auth/login')
      .send({ email: ana.email, password: 'WrongPass999' })
      .expect(401);
    expect(wrongPassword.body.message).toBe('Invalid credentials');
    const unknownEmail = await http()
      .post('/auth/login')
      .send({ email: 'ghost@mail.com', password: ana.password })
      .expect(401);
    expect(unknownEmail.body.message).toBe('Invalid credentials');
  });

  it('protects routes: GET /users/me requires a valid token', async () => {
    await http().get('/users/me').expect(401);
    await http()
      .get('/users/me')
      .set('Authorization', 'Bearer not-a-token')
      .expect(401);
    const { token } = await registerAndLogin(app, { email: 'me@mail.com' });
    const res = await http()
      .get('/users/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.data.email).toBe('me@mail.com');
  });
});
