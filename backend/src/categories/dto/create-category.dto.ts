import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { trim, trimToNull } from '../../common/transforms';

export class CreateCategoryDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  name!: string;

  /** Optional; a blank value is stored as null. */
  @Transform(trimToNull)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string | null;
}
