import type { Category } from '@prisma/client';

export class CategoryResponseDto {
  id!: string;
  name!: string;
  description!: string | null;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(category: Category): CategoryResponseDto {
    return {
      id: category.id,
      name: category.name,
      description: category.description,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    };
  }
}
