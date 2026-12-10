import { applyDecorators } from '@nestjs/common';
import { IsISO8601, Matches } from 'class-validator';

/** Calendar date in the "YYYY-MM-DD" format (e.g. 2026-02-28). */
export function IsDateOnly(): PropertyDecorator {
  return applyDecorators(
    Matches(/^\d{4}-\d{2}-\d{2}$/, {
      message: ({ property }) => `${property} must be in the YYYY-MM-DD format`,
    }),
    IsISO8601({ strict: true }),
  );
}
