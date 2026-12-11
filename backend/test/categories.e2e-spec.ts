import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import {
  TestUser,
  createTestApp,
  registerAndLogin,
  resetDatabase,
} from './utils/test-app';

describe('Categories (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userA: TestUser;
  let userB: TestUser;

  const http = () => request(app.getHttpServer());

  const createCategory = async (
    user: TestUser,
    body: { name: string; description?: string },
  ): Promise<{ id: string; name: string }> => {
    const res = await http()
      .post('/categories')
      .set('Authorization', `Bearer ${user.token}`)
      .send(body)
      .expect(201);
    return res.body.data;
  };

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    userA = await registerAndLogin(app);
    userB = await registerAndLogin(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it("creates and lists only the current user's categories", async () => {
    await createCategory(userA, { name: 'Alimentação', description: 'Comida' });
    await createCategory(userB, { name: 'Transporte' });

    const res = await http()
      .get('/categories')
      .set('Authorization', `Bearer ${userA.token}`)
      .expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0]).toMatchObject({
      name: 'Alimentação',
      description: 'Comida',
    });
  });

  it("returns 404 when accessing another user's category", async () => {
    const category = await createCategory(userA, { name: 'Fornecedor' });
    const auth = `Bearer ${userB.token}`;

    await http()
      .get(`/categories/${category.id}`)
      .set('Authorization', auth)
      .expect(404);
    await http()
      .patch(`/categories/${category.id}`)
      .set('Authorization', auth)
      .send({ name: 'Hacked' })
      .expect(404);
    await http()
      .delete(`/categories/${category.id}`)
      .set('Authorization', auth)
      .expect(404);

    const stored = await prisma.category.findUnique({
      where: { id: category.id },
    });
    expect(stored?.name).toBe('Fornecedor');
  });

  it('returns 409 for duplicate category name for the same user only', async () => {
    await createCategory(userA, { name: 'Transporte' });
    const res = await http()
      .post('/categories')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ name: 'Transporte' })
      .expect(409);
    expect(res.body.message).toBe('Category name already exists');

    await createCategory(userB, { name: 'Transporte' });
  });

  it('treats category names as case-insensitive duplicates', async () => {
    await createCategory(userA, { name: 'Alimentação' });
    const other = await createCategory(userA, { name: 'Transporte' });

    await http()
      .post('/categories')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ name: 'ALIMENTAÇÃO' })
      .expect(409);
    await http()
      .patch(`/categories/${other.id}`)
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ name: 'alimentação' })
      .expect(409);

    // Renaming a category to a different casing of its own name is allowed.
    await http()
      .patch(`/categories/${other.id}`)
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ name: 'TRANSPORTE' })
      .expect(200);
  });

  it('stores an empty description as null', async () => {
    const created = await http()
      .post('/categories')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ name: 'Blank', description: '   ' })
      .expect(201);
    expect(created.body.data.description).toBeNull();

    const withDescription = await createCategory(userA, {
      name: 'Described',
      description: 'Something',
    });
    const cleared = await http()
      .patch(`/categories/${withDescription.id}`)
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ description: '' })
      .expect(200);
    expect(cleared.body.data.description).toBeNull();
  });

  it('rejects PATCH with null name with 400', async () => {
    const category = await createCategory(userA, { name: 'Named' });
    await http()
      .patch(`/categories/${category.id}`)
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ name: null })
      .expect(400);
  });

  it('updates name and description with PATCH', async () => {
    const category = await createCategory(userA, { name: 'Old' });
    const res = await http()
      .patch(`/categories/${category.id}`)
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ name: 'New', description: 'Updated' })
      .expect(200);
    expect(res.body.data).toMatchObject({
      name: 'New',
      description: 'Updated',
    });
  });

  it('deletes an unused category with 204 and empty body', async () => {
    const category = await createCategory(userA, { name: 'Temp' });
    const res = await http()
      .delete(`/categories/${category.id}`)
      .set('Authorization', `Bearer ${userA.token}`)
      .expect(204);
    expect(res.body).toEqual({});
    await expect(prisma.category.count()).resolves.toBe(0);
  });

  it('refuses to delete a category that has transactions', async () => {
    const category = await createCategory(userA, { name: 'Used' });
    await prisma.transaction.create({
      data: {
        description: 'Lunch',
        amount: 25,
        type: 'EXPENSE',
        date: new Date('2026-03-10T00:00:00.000Z'),
        categoryId: category.id,
        userId: userA.userId,
      },
    });

    const res = await http()
      .delete(`/categories/${category.id}`)
      .set('Authorization', `Bearer ${userA.token}`)
      .expect(409);
    expect(res.body.message).toBe(
      'Category has transactions and cannot be deleted',
    );
    await expect(prisma.category.count()).resolves.toBe(1);
  });

  it('returns 400 for a non-uuid id and for an empty name', async () => {
    await http()
      .get('/categories/not-a-uuid')
      .set('Authorization', `Bearer ${userA.token}`)
      .expect(400);
    await http()
      .post('/categories')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ name: '   ' })
      .expect(400);
  });
});
