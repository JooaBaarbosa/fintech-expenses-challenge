import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import {
  PaginationMeta,
  isPaginated,
} from '../interfaces/paginated.interface';

export type ApiResponse<T> =
  | { data: T }
  | { data: T[]; meta: PaginationMeta }
  | undefined;

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<unknown>
> {
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<unknown>> {
    return next.handle().pipe(
      map((value) => {
        if (value === undefined) return undefined;
        if (isPaginated(value)) {
          return { data: value.items, meta: value.meta };
        }
        return { data: value };
      }),
    );
  }
}
