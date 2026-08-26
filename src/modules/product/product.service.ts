import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { ProductRepository } from './product.repository';

import {
  CreateProductDto,
  DecreaseStockDto,
  DeleteProductImageDto,
  GetProductsDto,
  IncreaseStockDto,
  ReplaceProductImageDto,
  SetMainProductImageDto,
  SetStockDto,
  UpdateProductDto,
  UpdateProductPriceDto,
} from './dto/product.dto';

import { CategoryService } from '../category/category.service';
import { BrandService } from '../brand/brand.service';

import { AwsService } from '../../common/aws/aws.service';
import { BaseImage } from '../../common/database/models/base-image.scjema';
import { CacheService } from '../../common/cache/cache.service';
import { Types } from 'mongoose';
import { createCacheHash } from '../../common/cache/cache.utils';
import { CacheKeys } from '../../common/cache/cache.kays';
@Injectable()
export class ProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly categoryService: CategoryService,
    private readonly brandService: BrandService,
    private readonly awsService: AwsService,
    private readonly cacheService: CacheService,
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

 

  const categoryResult =
    await this.categoryService.findById(
      category,
    );

  if (!categoryResult?.category) {
    throw new BadRequestException(
      'Category not found',
    );
  }

  
  const brandResult =
    await this.brandService.findById(
      brand,
    );

  if (!brandResult?.brand) {
    throw new BadRequestException(
      'Brand not found',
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
    const { name, slug, price, stock, description, category, brand } =
      createProductDto;

    const normalizedName = name.trim();

    const normalizedSlug = slug.trim().toLowerCase();

    const existingName = await this.productRepository.findByField(
      'name',
      normalizedName,
    );

    if (existingName) {
      throw new BadRequestException('Product name already exists');
    }

    const existingSlug = await this.productRepository.findByField(
      'slug',
      normalizedSlug,
    );

    if (existingSlug) {
      throw new BadRequestException('Product slug already exists');
    }

    const categoryResult = await this.categoryService.findById(category);

    if (!categoryResult?.category) {
      throw new BadRequestException('Category not found');
    }

    const brandResult = await this.brandService.findById(brand);

    if (!brandResult?.brand) {
      throw new BadRequestException('Brand not found');
    }

    const images: BaseImage[] = [];

    for (const file of files) {
      const image = await this.awsService.uploadFile(file, 'products');

      images.push(image);
    }

    const product = await this.productRepository.create({
      name: normalizedName,
      slug: normalizedSlug,
      price,
      stock,
      description: description?.trim(),

      category: new Types.ObjectId(category),

      brand: new Types.ObjectId(brand),

      images,

      createdBy: new Types.ObjectId(userId),
    });

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product created successfully',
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
  async findAll(getProductsDto: GetProductsDto) {
    const {
      page = 1,
      limit = 10,
      search,
      brand,
      category,
      sortOrder = 'desc',
    } = getProductsDto;

    const cacheKey = `products:list:${JSON.stringify({
      page,
      limit,
      search: search ?? '',
      brand: brand ?? '',
      category: category ?? '',
      sortOrder,
    })}`;

    const cached = await this.cacheService.get<string>(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const filter: Record<string, any> = {};

    if (brand) {
      filter.brand = brand;
    }

    if (category) {
      filter.category = category;
    }

    const products = await this.productRepository.paginate({
      page,
      limit,
      search,
      searchFields: ['name', 'slug'],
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
        createdAt: sortOrder === 'asc' ? 1 : -1,
      },
    });

    await this.cacheService.set(cacheKey, JSON.stringify(products), 20);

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
    const cacheKey = `products:item:${id}`;

    const cached = await this.cacheService.get<string>(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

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

    await this.cacheService.set(cacheKey, JSON.stringify(result), 20);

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

  

  if (price !== undefined) {
    updateData.price = price;
  }

 

  if (stock !== undefined) {
    updateData.stock = stock;
  }

  

  if (description !== undefined) {
    updateData.description =
      description.trim();
  }

  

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
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    const { name, slug, price, stock, description, category, brand } =
      updateProductDto;

    const updateData: Record<string, any> = {};

    if (name !== undefined) {
      const normalizedName = name.trim();

      const existingName = await this.productRepository.findByField(
        'name',
        normalizedName,
      );

      if (existingName && existingName._id.toString() !== id) {
        throw new BadRequestException('Product name already exists');
      }

      updateData.name = normalizedName;
    }

    if (slug !== undefined) {
      const normalizedSlug = slug.trim().toLowerCase();

      const existingSlug = await this.productRepository.findByField(
        'slug',
        normalizedSlug,
      );

      if (existingSlug && existingSlug._id.toString() !== id) {
        throw new BadRequestException('Product slug already exists');
      }

      updateData.slug = normalizedSlug;
    }

    if (price !== undefined) {
      updateData.price = price;
    }

    if (stock !== undefined) {
      updateData.stock = stock;
    }

    if (description !== undefined) {
      updateData.description = description.trim();
    }

    if (category !== undefined) {
      const categoryResult = await this.categoryService.findById(category);

      if (!categoryResult?.category) {
        throw new BadRequestException('Category not found');
      }

      updateData.category = category;
    }

    if (brand !== undefined) {
      const brandResult = await this.brandService.findById(brand);

      if (!brandResult?.brand) {
        throw new BadRequestException('Brand not found');
      }

      updateData.brand = brand;
    }

    if (files.length > 0) {
      const images: BaseImage[] = [];

      for (const file of files) {
        const image = await this.awsService.uploadFile(file, 'products');

        images.push(image);
      }

      updateData.images = [...(product.images ?? []), ...images];
    }

    const updatedProduct = await this.productRepository.updateById(
      id,
      updateData,
    );

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');
    return {
      message: 'Product updated successfully',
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
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    await this.productRepository.updateById(id, {
      isDeleted: true,
      deletedAt: new Date(),
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product deleted successfully',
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
    const product = await this.productRepository.restore(id);

    if (!product) {
      throw new NotFoundException('Deleted product not found');
    }

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product restored successfully',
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
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.productRepository.hardDelete(id);

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product permanently deleted successfully',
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
  async addImages(id: string, files: Express.Multer.File[] = []) {
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    if (!files.length) {
      throw new BadRequestException('At least one image is required');
    }

    const images: BaseImage[] = [];

    for (const file of files) {
      const image = await this.awsService.uploadFile(file, 'products');

      images.push(image);
    }

    const updatedProduct = await this.productRepository.updateById(id, {
      images: [...(product.images ?? []), ...images],
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product images added successfully',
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
  async deleteImage(id: string, deleteProductImageDto: DeleteProductImageDto) {
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    const { key } = deleteProductImageDto;

    const imageExists = product.images?.some((image) => image.key === key);

    if (!imageExists) {
      throw new NotFoundException('Product image not found');
    }

    await this.awsService.deleteFile(key);

    const updatedImages = product.images.filter((image) => image.key !== key);

    const updatedProduct = await this.productRepository.updateById(id, {
      images: updatedImages,
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product image deleted successfully',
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
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    if (!file) {
      throw new BadRequestException('New image is required');
    }

    const { key } = replaceProductImageDto;

    const imageIndex =
      product.images?.findIndex((image) => image.key === key) ?? -1;

    if (imageIndex === -1) {
      throw new NotFoundException('Product image not found');
    }

    const newImage = await this.awsService.uploadFile(file, 'products');

    await this.awsService.deleteFile(key);

    const updatedImages = [...(product.images ?? [])];

    updatedImages[imageIndex] = newImage;

    const updatedProduct = await this.productRepository.updateById(id, {
      images: updatedImages,
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product image replaced successfully',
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
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    const { key } = setMainProductImageDto;

    const imageExists = product.images?.some((image) => image.key === key);

    if (!imageExists) {
      throw new NotFoundException('Product image not found');
    }

    const updatedProduct = await this.productRepository.updateById(id, {
      mainImageKey: key,
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Main product image updated successfully',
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
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    if (!product.isActive) {
      throw new BadRequestException('Product is already inactive');
    }

    const updatedProduct = await this.productRepository.updateById(id, {
      isActive: false,
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product deactivated successfully',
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
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    if (product.isActive) {
      throw new BadRequestException('Product is already active');
    }

    const updatedProduct = await this.productRepository.updateById(id, {
      isActive: true,
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product activated successfully',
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
  async increaseStock(id: string, increaseStockDto: IncreaseStockDto) {
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    if (!product.isActive) {
      throw new BadRequestException(
        'Cannot update stock of an inactive product',
      );
    }

    const { quantity } = increaseStockDto;

    const updatedProduct = await this.productRepository.updateById(id, {
      $inc: {
        stock: quantity,
      },
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product stock increased successfully',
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
  async decreaseStock(id: string, decreaseStockDto: DecreaseStockDto) {
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    if (!product.isActive) {
      throw new BadRequestException(
        'Cannot update stock of an inactive product',
      );
    }

    const { quantity } = decreaseStockDto;

    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock. Available stock: ${product.stock}`,
      );
    }

    const updatedProduct = await this.productRepository.updateById(id, {
      $inc: {
        stock: -quantity,
      },
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product stock decreased successfully',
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
  async setStock(id: string, setStockDto: SetStockDto) {
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    if (!product.isActive) {
      throw new BadRequestException(
        'Cannot update stock of an inactive product',
      );
    }

    const { stock } = setStockDto;

    const updatedProduct = await this.productRepository.updateById(id, {
      stock,
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product stock updated successfully',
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
  async updatePrice(id: string, updateProductPriceDto: UpdateProductPriceDto) {
    const product = await this.productRepository.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    if (!product.isActive) {
      throw new BadRequestException(
        'Cannot update price of an inactive product',
      );
    }

    const { price } = updateProductPriceDto;

    const updatedProduct = await this.productRepository.updateById(id, {
      price,
    });

    await this.cacheService.delete(`products:item:${id}`);

    await this.cacheService.deleteByPattern('products:list:*');

    return {
      message: 'Product price updated successfully',
      price: updatedProduct?.price,
      product: updatedProduct,
    };
  }
}
