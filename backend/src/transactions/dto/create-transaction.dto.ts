import { TransactionType } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
} from 'class-validator';
import { trim } from '../../common/transforms';
import { IsDateOnly } from '../../common/validators/is-date-only.decorator';

export const MAX_AMOUNT = 999_999_999_999.99;

export class CreateTransactionDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  description!: string;

  @IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false })
  @IsPositive()
  @Max(MAX_AMOUNT)
  amount!: number;

  @IsUUID()
  categoryId!: string;

  @IsDateOnly()
  date!: string;

  @IsEnum(TransactionType)
  type!: TransactionType;
}
