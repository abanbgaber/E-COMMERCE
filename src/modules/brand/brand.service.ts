import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { BrandRepository } from './brand.repository';

import { BrandQueryDto, CreateBrandDto, GetBrandsDto, UpdateBrandDto } from './dto/brand.dto';

import { AwsService } from '../../common/aws/aws.service';

@Injectable()
export class BrandService {
  constructor(
    private readonly brandRepository: BrandRepository,
    private readonly awsService: AwsService,
  ) {}
  async create(
  createBrandDto: CreateBrandDto,
  userId: string,
  file?: Express.Multer.File,
) {
  const {
    name,
    slug,
    description,
  } = createBrandDto;

  const normalizedName = name.trim();

  const normalizedSlug = slug
    .trim()
    .toLowerCase();

  // =========================
  // CHECK DUPLICATE NAME
  // =========================

  const existingName =
    await this.brandRepository.findByField(
      'name',
      normalizedName,
    );

  if (existingName) {
    throw new BadRequestException(
      'Brand name already exists',
    );
  }

  // =========================
  // CHECK DUPLICATE SLUG
  // =========================

  const existingSlug =
    await this.brandRepository.findByField(
      'slug',
      normalizedSlug,
    );

  if (existingSlug) {
    throw new BadRequestException(
      'Brand slug already exists',
    );
  }

  // =========================
  // UPLOAD LOGO
  // =========================

  let logo;

  if (file) {
    logo =
      await this.awsService.uploadFile(
        file,
        'brands',
      );
  }

  // =========================
  // CREATE BRAND
  // =========================

  const brand =
    await this.brandRepository.create({
      name: normalizedName,
      slug: normalizedSlug,
      description:
        description?.trim(),

      createdBy: userId,

      ...(logo && {
        logo,
      }),
    });

  return {
    message:
      'Brand created successfully',
    brand,
  };
}
async findAll(
  getBrandsDto: GetBrandsDto,
) {
  const {
    page = 1,
    limit = 10,
    search,
    sortOrder = 'desc',
  } = getBrandsDto;

  return this.brandRepository.paginate({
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
  const brand =
    await this.brandRepository.findById(id);

  if (!brand || brand.isDeleted) {
    throw new NotFoundException(
      'Brand not found',
    );
  }

  return {
    brand,
  };
}
async update(
  id: string,
  updateBrandDto: UpdateBrandDto,
  file?: Express.Multer.File,
) {
  const brand =
    await this.brandRepository.findById(id);

  if (!brand || brand.isDeleted) {
    throw new NotFoundException(
      'Brand not found',
    );
  }

  const {
    name,
    slug,
    description,
  } = updateBrandDto;

  const updateData: Record<string, any> = {};

  if (name !== undefined) {
    const normalizedName = name.trim();

    const existingName =
      await this.brandRepository.findByField(
        'name',
        normalizedName,
      );

    if (
      existingName &&
      existingName._id.toString() !== id
    ) {
      throw new BadRequestException(
        'Brand name already exists',
      );
    }

    updateData.name = normalizedName;
  }

  if (slug !== undefined) {
    const normalizedSlug =
      slug.trim().toLowerCase();

    const existingSlug =
      await this.brandRepository.findByField(
        'slug',
        normalizedSlug,
      );

    if (
      existingSlug &&
      existingSlug._id.toString() !== id
    ) {
      throw new BadRequestException(
        'Brand slug already exists',
      );
    }

    updateData.slug = normalizedSlug;
  }

  if (description !== undefined) {
    updateData.description =
      description.trim();
  }

  if (file) {
    const logo =
      await this.awsService.uploadFile(
        file,
        'brands',
      );

    updateData.logo = logo;
  }

  const updatedBrand =
    await this.brandRepository.updateById(
      id,
      updateData,
    );

  return {
    message:
      'Brand updated successfully',
    brand: updatedBrand,
  };
}
async delete(id: string) {
  const brand =
    await this.brandRepository.findById(id);

  if (!brand || brand.isDeleted) {
    throw new NotFoundException(
      'Brand not found',
    );
  }

  await this.brandRepository.updateById(
    id,
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
  );

  return {
    message:
      'Brand deleted successfully',
  };
}
async restore(id: string) {
  const brand =
    await this.brandRepository.restore(id);

  if (!brand) {
    throw new NotFoundException(
      'Deleted brand not found',
    );
  }

  return {
    message:
      'Brand restored successfully',
    brand,
  };
}
async hardDelete(id: string) {
  const brand =
    await this.brandRepository.findById(id);

  if (!brand) {
    throw new NotFoundException(
      'Brand not found',
    );
  }

  await this.brandRepository.hardDelete(id);

  return {
    message:
      'Brand permanently deleted successfully',
  };
}
}
