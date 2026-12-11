import { IntersectionType, PartialType, PickType } from '@nestjs/mapped-types';
import { CreateCategoryDto } from './create-category.dto';

/**
 * Every field is optional, but `name` cannot be null.
 * `description` keeps its own rules, so "" or null clears it.
 */
export class UpdateCategoryDto extends IntersectionType(
  PartialType(PickType(CreateCategoryDto, ['name'] as const), {
    skipNullProperties: false,
  }),
  PickType(CreateCategoryDto, ['description'] as const),
) {}
