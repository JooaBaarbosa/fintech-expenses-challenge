import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import {
  TestUser,
  createTestApp,
  registerAndLogin,
  resetDatabase,
} from './utils/test-app';

interface TransactionBody {
  description: string;
  amount: number;
  categoryId: string;
  date: string;
  type: 'INCOME' | 'EXPENSE';
}

describe('Transactions (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userA: TestUser;
  let userB: TestUser;
  let categoryA: string;

  const http = () => request(app.getHttpServer());
  const auth = (user: TestUser) => `Bearer ${user.token}`;

  const createCategory = async (
    user: TestUser,
    name: string,
  ): Promise<string> => {
    const res = await http()
      .post('/categories')
      .set('Authorization', auth(user))
      .send({ name })
      .expect(201);
    return res.body.data.id;
  };

  const createTransaction = async (
    user: TestUser,
    overrides: Partial<TransactionBody> = {},
  ) => {
    const body: TransactionBody = {
      description: 'Lunch',
      amount: 50,
      categoryId: categoryA,
      date: '2026-03-10',
      type: 'EXPENSE',
      ...overrides,
    };
    const res = await http()
      .post('/transactions')
      .set('Authorization', auth(user))
      .send(body)
      .expect(201);
    return res.body.data;
  };

  const list = (user: TestUser, query = '') =>
    http().get(`/transactions${query}`).set('Authorization', auth(user));

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    userA = await registerAndLogin(app);
    userB = await registerAndLogin(app);
    categoryA = await createCategory(userA, 'Alimentação');
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates a transaction and returns amount as number and date as YYYY-MM-DD', async () => {
    const data = await createTransaction(userA, {
      amount: 150.5,
      date: '2026-03-10',
    });
    expect(data).toMatchObject({
      description: 'Lunch',
      amount: 150.5,
      date: '2026-03-10',
      type: 'EXPENSE',
      category: { id: categoryA, name: 'Alimentação' },
    });
  });

  it.each([10.123, 0, -5])('rejects invalid amount %p', async (amount) => {
    await http()
      .post('/transactions')
      .set('Authorization', auth(userA))
      .send({
        description: 'Bad',
        amount,
        categoryId: categoryA,
        date: '2026-03-10',
        type: 'EXPENSE',
      })
      .expect(400);
  });

  it('rejects a category owned by another user with 404', async () => {
    const res = await http()
      .post('/transactions')
      .set('Authorization', auth(userB))
      .send({
        description: 'Sneaky',
        amount: 10,
        categoryId: categoryA,
        date: '2026-03-10',
        type: 'EXPENSE',
      })
      .expect(404);
    expect(res.body.message).toBe('Category not found');

    const categoryB = await createCategory(userB, 'Mine');
    const own = await createTransaction(userB, { categoryId: categoryB });
    await http()
      .patch(`/transactions/${own.id}`)
      .set('Authorization', auth(userB))
      .send({ categoryId: categoryA })
      .expect(404);

    await expect(
      prisma.transaction.count({ where: { userId: userB.userId } }),
    ).resolves.toBe(1);
    const stored = await prisma.transaction.findUnique({
      where: { id: own.id },
    });
    expect(stored?.categoryId).toBe(categoryB);
  });

  it('paginates with meta', async () => {
    for (let day = 1; day <= 12; day++) {
      await createTransaction(userA, {
        date: `2026-01-${String(day).padStart(2, '0')}`,
      });
    }

    const page2 = await list(userA, '?page=2&limit=5').expect(200);
    expect(page2.body.data).toHaveLength(5);
    expect(page2.body.meta).toEqual({
      page: 2,
      limit: 5,
      total: 12,
      totalPages: 3,
    });
    expect(page2.body.data[0].date).toBe('2026-01-07');

    const beyond = await list(userA, '?page=4&limit=5').expect(200);
    expect(beyond.body.data).toEqual([]);
    expect(beyond.body.meta.total).toBe(12);
  });

  it('rejects invalid pagination params', async () => {
    await list(userA, '?page=0').expect(400);
    await list(userA, '?limit=101').expect(400);
  });

  it('rejects absurdly large page numbers with 400 instead of 500', async () => {
    await list(userA, '?page=1e300').expect(400);
  });

  it('filters by type and category', async () => {
    const other = await createCategory(userA, 'Receita de Cliente');
    await createTransaction(userA, { type: 'EXPENSE' });
    await createTransaction(userA, {
      type: 'INCOME',
      categoryId: other,
      amount: 900,
    });

    const incomes = await list(userA, '?type=INCOME').expect(200);
    expect(incomes.body.data).toHaveLength(1);
    expect(incomes.body.data[0].type).toBe('INCOME');

    const byCategory = await list(userA, `?categoryId=${categoryA}`).expect(
      200,
    );
    expect(byCategory.body.data).toHaveLength(1);
    expect(byCategory.body.data[0].category.id).toBe(categoryA);
  });

  it('filters by inclusive period', async () => {
    for (const date of [
      '2026-01-31',
      '2026-02-01',
      '2026-02-28',
      '2026-03-01',
    ]) {
      await createTransaction(userA, { date });
    }
    const res = await list(
      userA,
      '?startDate=2026-02-01&endDate=2026-02-28',
    ).expect(200);
    const dates = (res.body.data as { date: string }[])
      .map((t) => t.date)
      .sort();
    expect(dates).toEqual(['2026-02-01', '2026-02-28']);
  });

  it('rejects startDate after endDate with 400', async () => {
    const res = await list(
      userA,
      '?startDate=2026-03-01&endDate=2026-02-01',
    ).expect(400);
    expect(res.body.message).toBe(
      'startDate must be before or equal to endDate',
    );
  });

  it('isolates users', async () => {
    const transaction = await createTransaction(userA);

    const res = await list(userB).expect(200);
    expect(res.body.data).toEqual([]);

    await http()
      .get(`/transactions/${transaction.id}`)
      .set('Authorization', auth(userB))
      .expect(404);
    await http()
      .patch(`/transactions/${transaction.id}`)
      .set('Authorization', auth(userB))
      .send({ amount: 1 })
      .expect(404);
    await http()
      .delete(`/transactions/${transaction.id}`)
      .set('Authorization', auth(userB))
      .expect(404);
  });

  it.each(['categoryId', 'type', 'amount', 'description', 'date'])(
    'rejects PATCH with null %s with 400',
    async (field) => {
      const transaction = await createTransaction(userA);
      await http()
        .patch(`/transactions/${transaction.id}`)
        .set('Authorization', auth(userA))
        .send({ [field]: null })
        .expect(400);
    },
  );

  it('updates and deletes own transaction', async () => {
    const transaction = await createTransaction(userA, { amount: 10 });

    const updated = await http()
      .patch(`/transactions/${transaction.id}`)
      .set('Authorization', auth(userA))
      .send({ amount: 99.99 })
      .expect(200);
    expect(updated.body.data.amount).toBe(99.99);

    await http()
      .delete(`/transactions/${transaction.id}`)
      .set('Authorization', auth(userA))
      .expect(204);
    await http()
      .get(`/transactions/${transaction.id}`)
      .set('Authorization', auth(userA))
      .expect(404);
  });
});
