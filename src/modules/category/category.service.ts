import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AwsService } from '../../common/aws/aws.service';
import { CategoryRepository } from './category.repository';
import { CategoryQueryDto, CreateCategoryDto, GetCategoriesDto, UpdateCategoryDto } from './dto/category.dto';
@Injectable()
export class CategoryService {
  constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly awsService: AwsService,
  ) {}
  async create(
  createCategoryDto: CreateCategoryDto,
  userId: string,
  file?: Express.Multer.File,
) {
  const {
    name,
    slug,
    description,
  } = createCategoryDto;

  const normalizedName =
    name.trim();

  const normalizedSlug =
    slug.trim().toLowerCase();

  // =========================
  // CHECK DUPLICATE NAME
  // =========================

  const existingName =
    await this.categoryRepository.findByField(
      'name',
      normalizedName,
    );

  if (existingName) {
    throw new BadRequestException(
      'Category name already exists',
    );
  }

  // =========================
  // CHECK DUPLICATE SLUG
  // =========================

  const existingSlug =
    await this.categoryRepository.findByField(
      'slug',
      normalizedSlug,
    );

  if (existingSlug) {
    throw new BadRequestException(
      'Category slug already exists',
    );
  }

  // =========================
  // UPLOAD IMAGE
  // =========================

  let image;

  if (file) {
    image =
      await this.awsService.uploadFile(
        file,
        'categories',
      );
  }

  // =========================
  // CREATE CATEGORY
  // =========================

  const category =
    await this.categoryRepository.create({
      name: normalizedName,
      slug: normalizedSlug,
      description:
        description?.trim(),

      createdBy: userId,

      ...(image && {
        image,
      }),
    });

  return {
    message:
      'Category created successfully',
    category,
  };
}
async findAll(
  getCategoriesDto: GetCategoriesDto,
) {
  const {
    page = 1,
    limit = 10,
    search,
    sortOrder = 'desc',
  } = getCategoriesDto;

  return this.categoryRepository.paginate({
    page,
    limit,
    search,
    searchFields: [
      'name',
      'slug',
    ],
    sort: {
      createdAt:
        sortOrder === 'asc'
          ? 1
          : -1,
    },
  });
}
async findById(id: string) {
  const category =
    await this.categoryRepository.findById(id);

  if (!category || category.isDeleted) {
    throw new NotFoundException(
      'Category not found',
    );
  }

  return {
    category,
  };
}
async update(
  id: string,
  updateCategoryDto: UpdateCategoryDto,
  file?: Express.Multer.File,
) {
  const category =
    await this.categoryRepository.findById(id);

  if (!category || category.isDeleted) {
    throw new NotFoundException(
      'Category not found',
    );
  }

  const {
    name,
    slug,
    description,
  } = updateCategoryDto;

  const updateData: Record<string, any> = {};

  // =========================
  // NAME
  // =========================

  if (name !== undefined) {
    const normalizedName = name.trim();

    const existingName =
      await this.categoryRepository.findByField(
        'name',
        normalizedName,
      );

    if (
      existingName &&
      existingName._id.toString() !== id
    ) {
      throw new BadRequestException(
        'Category name already exists',
      );
    }

    updateData.name = normalizedName;
  }

  // =========================
  // SLUG
  // =========================

  if (slug !== undefined) {
    const normalizedSlug =
      slug.trim().toLowerCase();

    const existingSlug =
      await this.categoryRepository.findByField(
        'slug',
        normalizedSlug,
      );

    if (
      existingSlug &&
      existingSlug._id.toString() !== id
    ) {
      throw new BadRequestException(
        'Category slug already exists',
      );
    }

    updateData.slug = normalizedSlug;
  }

  // =========================
  // DESCRIPTION
  // =========================

  if (description !== undefined) {
    updateData.description =
      description.trim();
  }

  // =========================
  // IMAGE
  // =========================

  if (file) {
    const image =
      await this.awsService.uploadFile(
        file,
        'categories',
      );

    updateData.image = image;
  }

  // =========================
  // UPDATE
  // =========================

  const updatedCategory =
    await this.categoryRepository.updateById(
      id,
      updateData,
    );

  return {
    message:
      'Category updated successfully',
    category: updatedCategory,
  };
}
async delete(id: string) {
  const category =
    await this.categoryRepository.findById(id);

  if (!category || category.isDeleted) {
    throw new NotFoundException(
      'Category not found',
    );
  }

  await this.categoryRepository.updateById(
    id,
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
  );

  return {
    message:
      'Category deleted successfully',
  };
}
async restore(id: string) {
  const category =
    await this.categoryRepository.restore(id);

  if (!category) {
    throw new NotFoundException(
      'Deleted category not found',
    );
  }

  return {
    message:
      'Category restored successfully',
    category,
  };
}
async hardDelete(id: string) {
  const category =
    await this.categoryRepository.findById(id);

  if (!category) {
    throw new NotFoundException(
      'Category not found',
    );
  }

  await this.categoryRepository.hardDelete(id);

  return {
    message:
      'Category permanently deleted successfully',
  };
}
  
}
