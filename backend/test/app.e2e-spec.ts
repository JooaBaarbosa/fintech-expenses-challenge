import { createTestApp, resetDatabase } from './utils/test-app';

describe('App bootstrap (e2e)', () => {
  it('connects to the test database with migrations applied', async () => {
    const { app, prisma } = await createTestApp();
    await resetDatabase(prisma);
    await expect(prisma.user.count()).resolves.toBe(0);
    await app.close();
  });
});
