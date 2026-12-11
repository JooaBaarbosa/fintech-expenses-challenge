import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Category, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CategoryResponseDto } from './dto/category-response.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string): Promise<CategoryResponseDto[]> {
    const categories = await this.prisma.category.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
    return categories.map((category) =>
      CategoryResponseDto.fromEntity(category),
    );
  }

  async findOne(userId: string, id: string): Promise<CategoryResponseDto> {
    return CategoryResponseDto.fromEntity(await this.findOwned(userId, id));
  }

  async create(
    userId: string,
    dto: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    await this.assertNameAvailable(userId, dto.name);
    const category = await this.withUniqueName(() =>
      this.prisma.category.create({ data: { ...dto, userId } }),
    );
    return CategoryResponseDto.fromEntity(category);
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    await this.findOwned(userId, id);
    if (dto.name) await this.assertNameAvailable(userId, dto.name, id);
    const category = await this.withUniqueName(() =>
      this.prisma.category.update({ where: { id }, data: dto }),
    );
    return CategoryResponseDto.fromEntity(category);
  }

  async remove(userId: string, id: string): Promise<void> {
    await this.findOwned(userId, id);
    const transactions = await this.prisma.transaction.count({
      where: { categoryId: id },
    });
    if (transactions > 0) {
      throw new ConflictException(
        'Category has transactions and cannot be deleted',
      );
    }
    await this.prisma.category.delete({ where: { id } });
  }

  async assertOwned(userId: string, id: string): Promise<void> {
    await this.findOwned(userId, id);
  }

  private async findOwned(userId: string, id: string): Promise<Category> {
    const category = await this.prisma.category.findFirst({
      where: { id, userId },
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  /** Names are unique per user regardless of casing ("Alimentação" vs "alimentação"). */
  private async assertNameAvailable(
    userId: string,
    name: string,
    excludeId?: string,
  ): Promise<void> {
    const existing = await this.prisma.category.findFirst({
      where: {
        userId,
        name: { equals: name, mode: 'insensitive' },
        ...(excludeId && { id: { not: excludeId } }),
      },
    });
    if (existing) throw new ConflictException('Category name already exists');
  }

  private async withUniqueName(
    operation: () => Promise<Category>,
  ): Promise<Category> {
    try {
      return await operation();
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Category name already exists');
      }
      throw error;
    }
  }
}
