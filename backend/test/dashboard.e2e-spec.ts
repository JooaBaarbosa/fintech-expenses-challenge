import { INestApplication } from '@nestjs/common';
import { TransactionType } from '@prisma/client';
import request from 'supertest';
import { toDateOnly } from '../src/common/utils/date.util';
import { PrismaService } from '../src/prisma/prisma.service';
import {
  TestUser,
  createTestApp,
  registerAndLogin,
  resetDatabase,
} from './utils/test-app';

describe('Dashboard (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let user: TestUser;

  const FEBRUARY = '?startDate=2026-02-01&endDate=2026-02-28';

  const summary = (target: TestUser, query = '') =>
    request(app.getHttpServer())
      .get(`/dashboard${query}`)
      .set('Authorization', `Bearer ${target.token}`);

  const createCategory = async (
    target: TestUser,
    name: string,
  ): Promise<string> => {
    const category = await prisma.category.create({
      data: { name, userId: target.userId },
    });
    return category.id;
  };

  const addTransaction = (
    target: TestUser,
    categoryId: string,
    type: TransactionType,
    amount: string,
    date: string,
  ) =>
    prisma.transaction.create({
      data: {
        description: `${type} ${amount}`,
        amount,
        type,
        date: toDateOnly(date),
        categoryId,
        userId: target.userId,
      },
    });

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    user = await registerAndLogin(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns zeros and empty top list for a new user', async () => {
    const res = await summary(user).expect(200);
    expect(res.body.data).toEqual({
      balance: 0,
      totalIncome: 0,
      totalExpense: 0,
      period: { startDate: null, endDate: null },
      topExpenseCategories: [],
    });
  });

  it('computes period totals, all-time balance and top 3 expense categories', async () => {
    const income = await createCategory(user, 'Receita');
    const [a, b, c, d] = await Promise.all(
      ['A', 'B', 'C', 'D'].map((name) => createCategory(user, name)),
    );
    await addTransaction(user, income, 'INCOME', '1000', '2026-01-15');
    await addTransaction(user, income, 'INCOME', '500', '2026-02-10');
    await addTransaction(user, a, 'EXPENSE', '300', '2026-02-03');
    await addTransaction(user, b, 'EXPENSE', '200', '2026-02-04');
    await addTransaction(user, c, 'EXPENSE', '100', '2026-02-05');
    await addTransaction(user, d, 'EXPENSE', '50', '2026-02-06');
    await addTransaction(user, a, 'EXPENSE', '20', '2026-01-20');

    const res = await summary(user, FEBRUARY).expect(200);
    expect(res.body.data).toMatchObject({
      balance: 830,
      totalIncome: 500,
      totalExpense: 650,
      period: { startDate: '2026-02-01', endDate: '2026-02-28' },
    });
    expect(res.body.data.topExpenseCategories).toEqual([
      { categoryId: a, name: 'A', total: 300 },
      { categoryId: b, name: 'B', total: 200 },
      { categoryId: c, name: 'C', total: 100 },
    ]);
  });

  it('breaks ties between expense categories by category id', async () => {
    const ids = await Promise.all(
      ['X', 'Y', 'Z', 'W'].map((name) => createCategory(user, name)),
    );
    for (const id of ids) {
      await addTransaction(user, id, 'EXPENSE', '100', '2026-02-10');
    }

    const res = await summary(user, FEBRUARY).expect(200);
    const returned = (
      res.body.data.topExpenseCategories as { categoryId: string }[]
    ).map((category) => category.categoryId);
    expect(returned).toEqual([...ids].sort().slice(0, 3));
  });

  it('keeps decimal precision', async () => {
    const category = await createCategory(user, 'Cents');
    await addTransaction(user, category, 'EXPENSE', '0.10', '2026-02-01');
    await addTransaction(user, category, 'EXPENSE', '0.20', '2026-02-02');

    const res = await summary(user).expect(200);
    expect(res.body.data.totalExpense).toBe(0.3);
    expect(res.body.data.balance).toBe(-0.3);
  });

  it('includes transactions dated on endDate', async () => {
    const category = await createCategory(user, 'Edge');
    await addTransaction(user, category, 'EXPENSE', '42', '2026-02-28');
    await addTransaction(user, category, 'EXPENSE', '1', '2026-03-01');

    const res = await summary(user, FEBRUARY).expect(200);
    expect(res.body.data.totalExpense).toBe(42);
  });

  it("does not leak other users' data", async () => {
    const other = await registerAndLogin(app);
    const category = await createCategory(other, 'Other');
    await addTransaction(other, category, 'INCOME', '999', '2026-02-10');
    await addTransaction(other, category, 'EXPENSE', '111', '2026-02-11');

    const res = await summary(user, FEBRUARY).expect(200);
    expect(res.body.data).toMatchObject({
      balance: 0,
      totalIncome: 0,
      totalExpense: 0,
      topExpenseCategories: [],
    });
  });

  it('rejects startDate after endDate with 400', async () => {
    await summary(user, '?startDate=2026-03-01&endDate=2026-02-01').expect(400);
  });
});
