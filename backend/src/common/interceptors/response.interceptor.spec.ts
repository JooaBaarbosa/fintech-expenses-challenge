import { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { ResponseInterceptor } from './response.interceptor';

function run(value: unknown): Promise<unknown> {
  const interceptor = new ResponseInterceptor();
  const handler: CallHandler = { handle: () => of(value) };
  return lastValueFrom(
    interceptor.intercept({} as ExecutionContext, handler),
  );
}

describe('ResponseInterceptor', () => {
  it('wraps plain values in data', async () => {
    await expect(run({ id: 1 })).resolves.toEqual({ data: { id: 1 } });
  });

  it('unwraps paginated results into data and meta', async () => {
    const meta = { page: 1, limit: 10, total: 1, totalPages: 1 };
    await expect(run({ items: [1], meta })).resolves.toEqual({
      data: [1],
      meta,
    });
  });

  it('passes undefined through for 204 responses', async () => {
    await expect(run(undefined)).resolves.toBeUndefined();
  });
});
