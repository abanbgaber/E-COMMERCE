import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { ProductRepository } from './product.repository';

import { CreateProductDto, DecreaseStockDto, DeleteProductImageDto, GetProductsDto, IncreaseStockDto, ReplaceProductImageDto, SetMainProductImageDto, SetStockDto, UpdateProductDto, UpdateProductPriceDto } from './dto/product.dto';


import { CategoryService } from '../category/category.service';
import { BrandService } from '../brand/brand.service';

import { AwsService } from '../../common/aws/aws.service';
import { BaseImage } from '../../common/database/models/base-image.scjema';
import { CacheService, } from '../../common/cache/cache.service'
import { Types } from 'mongoose'
import { createCacheHash } from '../../common/cache/cache.utils';
import { CacheKeys } from '../../common/cache/cache.kays';
@Injectable()
export class ProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly categoryService: CategoryService,
    private readonly brandService: BrandService,
    private readonly awsService: AwsService,
    private readonly cacheService :CacheService
  ) {}
/*async create(
  createProductDto: CreateProductDto,
  userId: string,
  files: Express.Multer.File[] = [],
) {
  const {
    name,
    slug,
    price,
    stock,
    description,
    category,
    brand,
  } = createProductDto;

  const normalizedName =
    name.trim();

  const normalizedSlug =
    slug.trim().toLowerCase();

  // =========================
  // CHECK DUPLICATE NAME
  // =========================

  const existingName =
    await this.productRepository.findByField(
      'name',
      normalizedName,
    );

  if (existingName) {
    throw new BadRequestException(
      'Product name already exists',
    );
  }

  // =========================
  // CHECK DUPLICATE SLUG
  // =========================

  const existingSlug =
    await this.productRepository.findByField(
      'slug',
      normalizedSlug,
    );

  if (existingSlug) {
    throw new BadRequestException(
      'Product slug already exists',
    );
  }

  // =========================
  // CHECK CATEGORY
  // =========================

  const categoryResult =
    await this.categoryService.findById(
      category,
    );

  if (!categoryResult?.category) {
    throw new BadRequestException(
      'Category not found',
    );
  }

  // =========================
  // CHECK BRAND
  // =========================

  const brandResult =
    await this.brandService.findById(
      brand,
    );

  if (!brandResult?.brand) {
    throw new BadRequestException(
      'Brand not found',
    );
  }

  // =========================
  // UPLOAD IMAGES
  // =========================

  const images: BaseImage[] = [];

  for (const file of files) {
    const image =
      await this.awsService.uploadFile(
        file,
        'products',
      );

    images.push(image);
  }

  // =========================
  // CREATE PRODUCT
  // =========================

  const product =
    await this.productRepository.create({
      name: normalizedName,
      slug: normalizedSlug,
      price,
      stock,
      description:
        description?.trim(),
category: new Types.ObjectId(category),
  brand: new Types.ObjectId(brand),
      //category,
      //brand,

      images,
createdBy: new Types.ObjectId(userId),
      //createdBy: userId,
    });

  return {
    message:
      'Product created successfully',
    product,
  };
}*/
//cache
async create(
  createProductDto: CreateProductDto,
  userId: string,
  files: Express.Multer.File[] = [],
) {
  const {
    name,
    slug,
    price,
    stock,
    description,
    category,
    brand,
  } = createProductDto;

  const normalizedName =
    name.trim();

  const normalizedSlug =
    slug.trim().toLowerCase();

  // =========================
  // CHECK DUPLICATE NAME
  // =========================

  const existingName =
    await this.productRepository.findByField(
      'name',
      normalizedName,
    );

  if (existingName) {
    throw new BadRequestException(
      'Product name already exists',
    );
  }

  // =========================
  // CHECK DUPLICATE SLUG
  // =========================

  const existingSlug =
    await this.productRepository.findByField(
      'slug',
      normalizedSlug,
    );

  if (existingSlug) {
    throw new BadRequestException(
      'Product slug already exists',
    );
  }

  // =========================
  // CHECK CATEGORY
  // =========================

  const categoryResult =
    await this.categoryService.findById(
      category,
    );

  if (!categoryResult?.category) {
    throw new BadRequestException(
      'Category not found',
    );
  }

  // =========================
  // CHECK BRAND
  // =========================

  const brandResult =
    await this.brandService.findById(
      brand,
    );

  if (!brandResult?.brand) {
    throw new BadRequestException(
      'Brand not found',
    );
  }

  // =========================
  // UPLOAD IMAGES
  // =========================

  const images: BaseImage[] = [];

  for (const file of files) {
    const image =
      await this.awsService.uploadFile(
        file,
        'products',
      );

    images.push(image);
  }

  // =========================
  // CREATE PRODUCT
  // =========================

  const product =
    await this.productRepository.create({
      name: normalizedName,
      slug: normalizedSlug,
      price,
      stock,
      description:
        description?.trim(),

      category:
        new Types.ObjectId(category),

      brand:
        new Types.ObjectId(brand),

      images,

      createdBy:
        new Types.ObjectId(userId),
    });

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  // =========================
  // RETURN
  // =========================

  return {
    message:
      'Product created successfully',
    product,
  };
}
/*async findAll(
  getProductsDto: GetProductsDto,
) {
  const {
    page = 1,
    limit = 10,
    search,
    brand,
    category,
    sortOrder = 'desc',
  } = getProductsDto;

  const filter: Record<string, any> = {};

  if (brand) {
    filter.brand = brand;
  }

  if (category) {
    filter.category = category;
  }

  return this.productRepository.paginate({
    page,
    limit,
    search,
    searchFields: [
      'name',
      'slug',
    ],
    filter,
    populate: [
      {
        path: 'brand',
      },
      {
        path: 'category',
      },
    ],
    sort: {
      createdAt:
        sortOrder === 'asc'
          ? 1
          : -1,
    },
  });
}*/
//cache
async findAll(
  getProductsDto: GetProductsDto,
) {
  const {
    page = 1,
    limit = 10,
    search,
    brand,
    category,
    sortOrder = 'desc',
  } = getProductsDto;

  // =========================
  // CACHE KEY
  // =========================

  const cacheKey = `products:list:${JSON.stringify({
    page,
    limit,
    search: search ?? '',
    brand: brand ?? '',
    category: category ?? '',
    sortOrder,
  })}`;

  // =========================
  // CHECK CACHE
  // =========================

  const cached =
    await this.cacheService.get<string>(
      cacheKey,
    );

  if (cached) {
    return JSON.parse(cached);
  }

  // =========================
  // BUILD FILTER
  // =========================

  const filter: Record<string, any> = {};

  if (brand) {
    filter.brand = brand;
  }

  if (category) {
    filter.category = category;
  }

  // =========================
  // GET FROM DATABASE
  // =========================

  const products =
    await this.productRepository.paginate({
      page,
      limit,
      search,
      searchFields: [
        'name',
        'slug',
      ],
      filter,
      populate: [
        {
          path: 'brand',
        },
        {
          path: 'category',
        },
      ],
      sort: {
        createdAt:
          sortOrder === 'asc'
            ? 1
            : -1,
      },
    });

  // =========================
  // SAVE IN CACHE
  // =========================

  await this.cacheService.set(
    cacheKey,
    JSON.stringify(products),
    20,
  );

  return products;
}
/*async findById(id: string) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  await product.populate([
    {
      path: 'brand',
    },
    {
      path: 'category',
    },
  ]);

  return {
    product,
  };
}*/
//cache
async findById(id: string) {
  // =========================
  // CACHE KEY
  // =========================

  const cacheKey =
    `products:item:${id}`;

  // =========================
  // CHECK CACHE
  // =========================

  const cached =
    await this.cacheService.get<string>(
      cacheKey,
    );

  if (cached) {
    return JSON.parse(cached);
  }

  // =========================
  // GET FROM DATABASE
  // =========================

  const product =
    await this.productRepository.findById(
      id,
    );

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // POPULATE
  // =========================

  await product.populate([
    {
      path: 'brand',
    },
    {
      path: 'category',
    },
  ]);

  const result = {
    product,
  };

  // =========================
  // SAVE IN CACHE
  // =========================

  await this.cacheService.set(
    cacheKey,
    JSON.stringify(result),
    20,
  );

  return result;
}
/*async update(
  id: string,
  updateProductDto: UpdateProductDto,
  userId: string,
  files: Express.Multer.File[] = [],
) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  const {
    name,
    slug,
    price,
    stock,
    description,
    category,
    brand,
  } = updateProductDto;

  const updateData: Record<string, any> = {};

  // =========================
  // NAME
  // =========================

  if (name !== undefined) {
    const normalizedName =
      name.trim();

    const existingName =
      await this.productRepository.findByField(
        'name',
        normalizedName,
      );

    if (
      existingName &&
      existingName._id.toString() !== id
    ) {
      throw new BadRequestException(
        'Product name already exists',
      );
    }

    updateData.name =
      normalizedName;
  }

  // =========================
  // SLUG
  // =========================

  if (slug !== undefined) {
    const normalizedSlug =
      slug.trim().toLowerCase();

    const existingSlug =
      await this.productRepository.findByField(
        'slug',
        normalizedSlug,
      );

    if (
      existingSlug &&
      existingSlug._id.toString() !== id
    ) {
      throw new BadRequestException(
        'Product slug already exists',
      );
    }

    updateData.slug =
      normalizedSlug;
  }

  // =========================
  // PRICE
  // =========================

  if (price !== undefined) {
    updateData.price = price;
  }

  // =========================
  // STOCK
  // =========================

  if (stock !== undefined) {
    updateData.stock = stock;
  }

  // =========================
  // DESCRIPTION
  // =========================

  if (description !== undefined) {
    updateData.description =
      description.trim();
  }

  // =========================
  // CATEGORY
  // =========================

  if (category !== undefined) {
    const categoryResult =
      await this.categoryService.findById(
        category,
      );

    if (!categoryResult?.category) {
      throw new BadRequestException(
        'Category not found',
      );
    }

    updateData.category =
      category;
  }

  // =========================
  // BRAND
  // =========================

  if (brand !== undefined) {
    const brandResult =
      await this.brandService.findById(
        brand,
      );

    if (!brandResult?.brand) {
      throw new BadRequestException(
        'Brand not found',
      );
    }

    updateData.brand = brand;
  }

  // =========================
  // IMAGES
  // =========================

  if (files.length > 0) {
    const images: BaseImage[] = [];

    for (const file of files) {
      const image =
        await this.awsService.uploadFile(
          file,
          'products',
        );

      images.push(image);
    }

    updateData.images = [
      ...(product.images ?? []),
      ...images,
    ];
  }

  // =========================
  // UPDATE
  // =========================

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      updateData,
    );

  return {
    message:
      'Product updated successfully',
    product: updatedProduct,
  };
}*/
//cache
async update(
  id: string,
  updateProductDto: UpdateProductDto,
  userId: string,
  files: Express.Multer.File[] = [],
) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  const {
    name,
    slug,
    price,
    stock,
    description,
    category,
    brand,
  } = updateProductDto;

  const updateData: Record<string, any> = {};

  // =========================
  // NAME
  // =========================

  if (name !== undefined) {
    const normalizedName =
      name.trim();

    const existingName =
      await this.productRepository.findByField(
        'name',
        normalizedName,
      );

    if (
      existingName &&
      existingName._id.toString() !== id
    ) {
      throw new BadRequestException(
        'Product name already exists',
      );
    }

    updateData.name =
      normalizedName;
  }

  // =========================
  // SLUG
  // =========================

  if (slug !== undefined) {
    const normalizedSlug =
      slug.trim().toLowerCase();

    const existingSlug =
      await this.productRepository.findByField(
        'slug',
        normalizedSlug,
      );

    if (
      existingSlug &&
      existingSlug._id.toString() !== id
    ) {
      throw new BadRequestException(
        'Product slug already exists',
      );
    }

    updateData.slug =
      normalizedSlug;
  }

  // =========================
  // PRICE
  // =========================

  if (price !== undefined) {
    updateData.price = price;
  }

  // =========================
  // STOCK
  // =========================

  if (stock !== undefined) {
    updateData.stock = stock;
  }

  // =========================
  // DESCRIPTION
  // =========================

  if (description !== undefined) {
    updateData.description =
      description.trim();
  }

  // =========================
  // CATEGORY
  // =========================

  if (category !== undefined) {
    const categoryResult =
      await this.categoryService.findById(
        category,
      );

    if (!categoryResult?.category) {
      throw new BadRequestException(
        'Category not found',
      );
    }

    updateData.category =
      category;
  }

  // =========================
  // BRAND
  // =========================

  if (brand !== undefined) {
    const brandResult =
      await this.brandService.findById(
        brand,
      );

    if (!brandResult?.brand) {
      throw new BadRequestException(
        'Brand not found',
      );
    }

    updateData.brand = brand;
  }

  // =========================
  // IMAGES
  // =========================

  if (files.length > 0) {
    const images: BaseImage[] = [];

    for (const file of files) {
      const image =
        await this.awsService.uploadFile(
          file,
          'products',
        );

      images.push(image);
    }

    updateData.images = [
      ...(product.images ?? []),
      ...images,
    ];
  }

  // =========================
  // UPDATE
  // =========================

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      updateData,
    );
// =========================
// INVALIDATE PRODUCT CACHE
// =========================

await this.cacheService.delete(
  `products:item:${id}`,
);

// =========================
// INVALIDATE PRODUCTS LIST CACHE
// =========================

await this.cacheService.deleteByPattern(
  'products:list:*',
);
  return {
    message:
      'Product updated successfully',
    product: updatedProduct,
  };
}
/*async delete(id: string) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  await this.productRepository.updateById(
    id,
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
  );

  return {
    message:
      'Product deleted successfully',
  };
}*/
//cache
async delete(id: string) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // SOFT DELETE
  // =========================

  await this.productRepository.updateById(
    id,
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
  );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  // =========================
  // RETURN
  // =========================

  return {
    message:
      'Product deleted successfully',
  };
}
/*async restore(id: string) {
  const product =
    await this.productRepository.restore(id);

  if (!product) {
    throw new NotFoundException(
      'Deleted product not found',
    );
  }

  return {
    message:
      'Product restored successfully',
    product,
  };
}*/
//cache
async restore(id: string) {
  // =========================
  // RESTORE PRODUCT
  // =========================

  const product =
    await this.productRepository.restore(id);

  if (!product) {
    throw new NotFoundException(
      'Deleted product not found',
    );
  }

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
   `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product restored successfully',
    product,
  };
}
/*async hardDelete(id: string) {
  const product =
    await this.productRepository.findById(id);

  if (!product) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  await this.productRepository.hardDelete(id);

  return {
    message:
      'Product permanently deleted successfully',
  };
}*/
//cache
async hardDelete(id: string) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // HARD DELETE
  // =========================

  await this.productRepository.hardDelete(
    id,
  );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product permanently deleted successfully',
  };
}
/*async addImages(
  id: string,
  files: Express.Multer.File[] = [],
) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  if (!files.length) {
    throw new BadRequestException(
      'At least one image is required',
    );
  }

  const images: BaseImage[] = [];

  for (const file of files) {
    const image =
      await this.awsService.uploadFile(
        file,
        'products',
      );

    images.push(image);
  }

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        images: [
          ...(product.images ?? []),
          ...images,
        ],
      },
    );

  return {
    message:
      'Product images added successfully',
    product: updatedProduct,
  };
}*/
//cache
async addImages(
  id: string,
  files: Express.Multer.File[] = [],
) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // CHECK FILES
  // =========================

  if (!files.length) {
    throw new BadRequestException(
      'At least one image is required',
    );
  }

  // =========================
  // UPLOAD IMAGES
  // =========================

  const images: BaseImage[] = [];

  for (const file of files) {
    const image =
      await this.awsService.uploadFile(
        file,
        'products',
      );

    images.push(image);
  }

  // =========================
  // UPDATE PRODUCT
  // =========================

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        images: [
          ...(product.images ?? []),
          ...images,
        ],
      },
    );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product images added successfully',
    product: updatedProduct,
  };
}
/*async deleteImage(
  id: string,
  deleteProductImageDto: DeleteProductImageDto,
) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  const { key } =
    deleteProductImageDto;

  const imageExists =
    product.images?.some(
      (image) => image.key === key,
    );

  if (!imageExists) {
    throw new NotFoundException(
      'Product image not found',
    );
  }

  // Remove image from S3
  await this.awsService.deleteFile(key);

  // Remove image from MongoDB
  const updatedImages =
    product.images.filter(
      (image) => image.key !== key,
    );

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        images: updatedImages,
      },
    );

  return {
    message:
      'Product image deleted successfully',
    product: updatedProduct,
  };
}*/
//cache
async deleteImage(
  id: string,
  deleteProductImageDto: DeleteProductImageDto,
) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // GET IMAGE KEY
  // =========================

  const { key } =
    deleteProductImageDto;

  // =========================
  // CHECK IMAGE
  // =========================

  const imageExists =
    product.images?.some(
      (image) => image.key === key,
    );

  if (!imageExists) {
    throw new NotFoundException(
      'Product image not found',
    );
  }

  // =========================
  // DELETE IMAGE FROM S3
  // =========================

  await this.awsService.deleteFile(
    key,
  );

  // =========================
  // REMOVE IMAGE FROM MONGODB
  // =========================

  const updatedImages =
    product.images.filter(
      (image) => image.key !== key,
    );

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        images: updatedImages,
      },
    );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product image deleted successfully',
    product: updatedProduct,
  };
}
/*async replaceImage(
  id: string,
  replaceProductImageDto: ReplaceProductImageDto,
  file: Express.Multer.File,
) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  if (!file) {
    throw new BadRequestException(
      'New image is required',
    );
  }

  const { key } =
    replaceProductImageDto;

  const imageIndex =
    product.images?.findIndex(
      (image) => image.key === key,
    ) ?? -1;

  if (imageIndex === -1) {
    throw new NotFoundException(
      'Product image not found',
    );
  }

  // Upload new image
  const newImage =
    await this.awsService.uploadFile(
      file,
      'products',
    );

  // Delete old image from S3
  await this.awsService.deleteFile(key);

  // Replace image in array
  const updatedImages = [
    ...(product.images ?? []),
  ];

  updatedImages[imageIndex] =
    newImage;

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        images: updatedImages,
      },
    );

  return {
    message:
      'Product image replaced successfully',
    product: updatedProduct,
  };
}*/
//cache
async replaceImage(
  id: string,
  replaceProductImageDto: ReplaceProductImageDto,
  file: Express.Multer.File,
) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // CHECK FILE
  // =========================

  if (!file) {
    throw new BadRequestException(
      'New image is required',
    );
  }

  const { key } =
    replaceProductImageDto;

  // =========================
  // FIND IMAGE
  // =========================

  const imageIndex =
    product.images?.findIndex(
      (image) => image.key === key,
    ) ?? -1;

  if (imageIndex === -1) {
    throw new NotFoundException(
      'Product image not found',
    );
  }

  // =========================
  // UPLOAD NEW IMAGE
  // =========================

  const newImage =
    await this.awsService.uploadFile(
      file,
      'products',
    );

  // =========================
  // DELETE OLD IMAGE FROM S3
  // =========================

  await this.awsService.deleteFile(
    key,
  );

  // =========================
  // REPLACE IMAGE
  // =========================

  const updatedImages = [
    ...(product.images ?? []),
  ];

  updatedImages[imageIndex] =
    newImage;

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        images: updatedImages,
      },
    );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product image replaced successfully',
    product: updatedProduct,
  };
}
/*async setMainImage(
  id: string,
  setMainProductImageDto: SetMainProductImageDto,
) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  const { key } =
    setMainProductImageDto;

  const imageExists =
    product.images?.some(
      (image) => image.key === key,
    );

  if (!imageExists) {
    throw new NotFoundException(
      'Product image not found',
    );
  }

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        mainImageKey: key,
      },
    );

  return {
    message:
      'Main product image updated successfully',
    product: updatedProduct,
  };
}*/
//cache
async setMainImage(
  id: string,
  setMainProductImageDto: SetMainProductImageDto,
) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // GET IMAGE KEY
  // =========================

  const { key } =
    setMainProductImageDto;

  // =========================
  // CHECK IMAGE
  // =========================

  const imageExists =
    product.images?.some(
      (image) => image.key === key,
    );

  if (!imageExists) {
    throw new NotFoundException(
      'Product image not found',
    );
  }

  // =========================
  // UPDATE MAIN IMAGE
  // =========================

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        mainImageKey: key,
      },
    );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Main product image updated successfully',
    product: updatedProduct,
  };
}
/*async deactivate(id: string) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  if (!product.isActive) {
    throw new BadRequestException(
      'Product is already inactive',
    );
  }

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        isActive: false,
      },
    );

  return {
    message:
      'Product deactivated successfully',
    product: updatedProduct,
  };
}*/
//cache
async deactivate(id: string) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // CHECK CURRENT STATUS
  // =========================

  if (!product.isActive) {
    throw new BadRequestException(
      'Product is already inactive',
    );
  }

  // =========================
  // DEACTIVATE
  // =========================

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        isActive: false,
      },
    );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product deactivated successfully',
    product: updatedProduct,
  };
}
/*async activate(id: string) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  if (product.isActive) {
    throw new BadRequestException(
      'Product is already active',
    );
  }

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        isActive: true,
      },
    );

  return {
    message:
      'Product activated successfully',
    product: updatedProduct,
  };
}*/
//cache
async activate(id: string) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // CHECK CURRENT STATUS
  // =========================

  if (product.isActive) {
    throw new BadRequestException(
      'Product is already active',
    );
  }

  // =========================
  // ACTIVATE
  // =========================

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        isActive: true,
      },
    );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product activated successfully',
    product: updatedProduct,
  };
}
/*async increaseStock(
  id: string,
  increaseStockDto: IncreaseStockDto,
) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  if (!product.isActive) {
    throw new BadRequestException(
      'Cannot update stock of an inactive product',
    );
  }

  const { quantity } =
    increaseStockDto;

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        $inc: {
          stock: quantity,
        },
      },
    );

  return {
    message:
      'Product stock increased successfully',
    stock: updatedProduct?.stock,
    product: updatedProduct,
  };
}*/
//cache
async increaseStock(
  id: string,
  increaseStockDto: IncreaseStockDto,
) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // CHECK ACTIVE
  // =========================

  if (!product.isActive) {
    throw new BadRequestException(
      'Cannot update stock of an inactive product',
    );
  }

  // =========================
  // INCREASE STOCK
  // =========================

  const { quantity } =
    increaseStockDto;

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        $inc: {
          stock: quantity,
        },
      },
    );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product stock increased successfully',
    stock: updatedProduct?.stock,
    product: updatedProduct,
  };
}
/*async decreaseStock(
  id: string,
  decreaseStockDto: DecreaseStockDto,
) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  if (!product.isActive) {
    throw new BadRequestException(
      'Cannot update stock of an inactive product',
    );
  }

  const { quantity } =
    decreaseStockDto;

  if (product.stock < quantity) {
    throw new BadRequestException(
      `Insufficient stock. Available stock: ${product.stock}`,
    );
  }

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        $inc: {
          stock: -quantity,
        },
      },
    );

  return {
    message:
      'Product stock decreased successfully',
    stock: updatedProduct?.stock,
    product: updatedProduct,
  };
}*/
//cache
async decreaseStock(
  id: string,
  decreaseStockDto: DecreaseStockDto,
) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // CHECK ACTIVE
  // =========================

  if (!product.isActive) {
    throw new BadRequestException(
      'Cannot update stock of an inactive product',
    );
  }

  // =========================
  // CHECK STOCK
  // =========================

  const { quantity } =
    decreaseStockDto;

  if (product.stock < quantity) {
    throw new BadRequestException(
      `Insufficient stock. Available stock: ${product.stock}`,
    );
  }

  // =========================
  // DECREASE STOCK
  // =========================

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        $inc: {
          stock: -quantity,
        },
      },
    );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product stock decreased successfully',
    stock: updatedProduct?.stock,
    product: updatedProduct,
  };
}
/*async setStock(
  id: string,
  setStockDto: SetStockDto,
) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  if (!product.isActive) {
    throw new BadRequestException(
      'Cannot update stock of an inactive product',
    );
  }

  const { stock } = setStockDto;

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        stock,
      },
    );

  return {
    message:
      'Product stock updated successfully',
    stock: updatedProduct?.stock,
    product: updatedProduct,
  };
}*/
//cache
async setStock(
  id: string,
  setStockDto: SetStockDto,
) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // CHECK ACTIVE
  // =========================

  if (!product.isActive) {
    throw new BadRequestException(
      'Cannot update stock of an inactive product',
    );
  }

  // =========================
  // SET STOCK
  // =========================

  const { stock } =
    setStockDto;

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        stock,
      },
    );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product stock updated successfully',
    stock: updatedProduct?.stock,
    product: updatedProduct,
  };
}
/*async updatePrice(
  id: string,
  updateProductPriceDto: UpdateProductPriceDto,
) {
  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  if (!product.isActive) {
    throw new BadRequestException(
      'Cannot update price of an inactive product',
    );
  }

  const { price } =
    updateProductPriceDto;

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        price,
      },
    );

  return {
    message:
      'Product price updated successfully',
    price: updatedProduct?.price,
    product: updatedProduct,
  };
}*/
//cache
async updatePrice(
  id: string,
  updateProductPriceDto: UpdateProductPriceDto,
) {
  // =========================
  // GET PRODUCT
  // =========================

  const product =
    await this.productRepository.findById(id);

  if (!product || product.isDeleted) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  // =========================
  // CHECK ACTIVE
  // =========================

  if (!product.isActive) {
    throw new BadRequestException(
      'Cannot update price of an inactive product',
    );
  }

  // =========================
  // UPDATE PRICE
  // =========================

  const { price } =
    updateProductPriceDto;

  const updatedProduct =
    await this.productRepository.updateById(
      id,
      {
        price,
      },
    );

  // =========================
  // INVALIDATE PRODUCT CACHE
  // =========================

  await this.cacheService.delete(
    `products:item:${id}`,
  );

  // =========================
  // INVALIDATE PRODUCTS LIST CACHE
  // =========================

  await this.cacheService.deleteByPattern(
    'products:list:*',
  );

  return {
    message:
      'Product price updated successfully',
    price: updatedProduct?.price,
    product: updatedProduct,
  };
}
}