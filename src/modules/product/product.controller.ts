import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';

import {
  FileInterceptor,
  FilesInterceptor,
} from '@nestjs/platform-express';

import { ProductService } from './product.service';

import {
  CreateProductDto,
  GetProductsDto,
  UpdateProductDto,
  DeleteProductImageDto,
  ReplaceProductImageDto,
  SetMainProductImageDto,
  IncreaseStockDto,
  DecreaseStockDto,
  SetStockDto,
  UpdateProductPriceDto,
} from './dto/product.dto';

import { Role } from '../../common/enums/user.enums';

import {
  Permission,
} from '../../common/enums/permission.enums';

import {
  Roles,
} from '../../common/decorators/roles.decorator';

import {
  Permissions,
} from '../../common/decorators/permission.decorator';

import {
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { LowerCasePipe, ParseObjectIdPipe, TrimPipe } from '../../common/pipes/common.pipe';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';


@ApiTags('products')
@ApiBearerAuth('access-token')
@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
  ) {}

  // =====================================================
  // CREATE PRODUCT
  // =====================================================

  /*@Post('create')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.CREATE_PRODUCT,
  )
  @ApiOperation({
  summary: 'Create a new product',
  description:
    'Creates a new product with optional product images.',
})
//form-data  @ApiConsumes  @ApiBody
@ApiConsumes('multipart/form-data')
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        example: 'iPhone 17 Pro Max',
      },
      slug: {
        type: 'string',
        example: 'iphone-17-pro-max',
      },
      price: {
        type: 'number',
        example: 49999.99,
      },
      stock: {
        type: 'integer',
        example: 50,
      },
      description: {
        type: 'string',
        example:
          'Latest generation smartphone with advanced camera system.',
      },
      category: {
        type: 'string',
        example: '66c8a4e5f1a2b3c4d5e6f789',
      },
      brand: {
        type: 'string',
        example: '66c8a4e5f1a2b3c4d5e6f780',
      },
      files: {
        type: 'array',
        items: {
          type: 'string',
          format: 'binary',
        },
      },
    },
    required: [
      'name',
      'slug',
      'price',
      'stock',
      'category',
      'brand',
    ],
  },
})
@ApiResponse({
  status: 201,
  description: 'Product created successfully.',
})
@ApiResponse({
  status: 400,
  description: 'Invalid product data or duplicate product.',
})
@ApiResponse({
  status: 401,
  description: 'Unauthorized.',
})
@ApiResponse({
  status: 403,
  description:
    'User does not have permission to create products.',
})
  @UseInterceptors(
    FilesInterceptor('files', 10),
  )
  async create(
    @Body(
      new TrimPipe(),
      new LowerCasePipe(),
    )
    createProductDto: CreateProductDto,

    @CurrentUser('sub')
    userId: string,

    @UploadedFiles()
    files?: Express.Multer.File[],
  ) {
    return this.productService.create(
      createProductDto,
      userId,
      files ?? [],
    );
  }*/

  // =====================================================
  // GET ALL PRODUCTS
  // =====================================================


  
@Post('create')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
@Permissions(
  Permission.CREATE_PRODUCT,
)
@ApiOperation({
  summary: 'Create a new product',
  description:
    'Creates a new product with optional product images.',
})
@ApiConsumes('multipart/form-data')
@ApiBody({
  schema: {
    type: 'object',
    required: [
      'name',
      'slug',
      'price',
      'stock',
      'category',
      'brand',
    ],
    properties: {
      name: {
        type: 'string',
        minLength: 2,
        maxLength: 150,
        example: 'iPhone 17 Pro Max',
      },

      slug: {
        type: 'string',
        minLength: 2,
        maxLength: 200,
        example: 'iphone-17-pro-max',
      },

      price: {
        type: 'number',
        minimum: 0,
        example: 49999.99,
      },

      stock: {
        type: 'integer',
        minimum: 0,
        example: 50,
      },

      description: {
        type: 'string',
        minLength: 10,
        maxLength: 2000,
        example:
          'Latest generation smartphone with advanced camera system.',
      },

      category: {
        type: 'string',
        example: '66c8a4e5f1a2b3c4d5e6f789',
      },

      brand: {
        type: 'string',
        example: '66c8a4e5f1a2b3c4d5e6f780',
      },

      files: {
        type: 'array',
        items: {
          type: 'string',
          format: 'binary',
        },
        description:
          'Product images. You can upload up to 10 images.',
      },
    },
  },
})
@ApiResponse({
  status: 201,
  description: 'Product created successfully.',
})
@ApiResponse({
  status: 400,
  description:
    'Invalid product data or duplicate product.',
})
@ApiResponse({
  status: 401,
  description: 'Unauthorized.',
})
@ApiResponse({
  status: 403,
  description:
    'User does not have permission to create products.',
})
@UseInterceptors(
  FilesInterceptor('files', 10),
)
async create(
  @Body(
    new TrimPipe(),
    new LowerCasePipe(),
  )
  createProductDto: CreateProductDto,

  @CurrentUser('sub')
  userId: string,

  @UploadedFiles()
  files?: Express.Multer.File[],
) {
  return this.productService.create(
    createProductDto,
    userId,
    files ?? [],
  );
}


  @Get()
  @Permissions(
    Permission.READ_PRODUCT,
  )
  async findAll(
    @Query()
    getProductsDto: GetProductsDto,
  ) {
    return this.productService.findAll(
      getProductsDto,
    );
  }

  // =====================================================
  // GET PRODUCT BY ID
  // =====================================================

  @Get(':id')
  @Permissions(
    Permission.READ_PRODUCT,
  )
  async findById(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,
  ) {
    return this.productService.findById(
      id,
    );
  }

  // =====================================================
  // UPDATE PRODUCT
  // =====================================================

  @Patch(':id')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  @UseInterceptors(
    FilesInterceptor('files', 10),
  )
  async update(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,

    @Body(
      new TrimPipe(),
      new LowerCasePipe(),
    )
    updateProductDto: UpdateProductDto,

    @CurrentUser('sub')
    userId: string,

    @UploadedFiles()
    files?: Express.Multer.File[],
  ) {
    return this.productService.update(
      id,
      updateProductDto,
      userId,
      files ?? [],
    );
  }

  // =====================================================
  // SOFT DELETE PRODUCT
  // =====================================================

  @Delete(':id')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.DELETE_PRODUCT,
  )
  async delete(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,
  ) {
    return this.productService.delete(
      id,
    );
  }

  // =====================================================
  // RESTORE PRODUCT
  // =====================================================

  @Patch(':id/restore')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  async restore(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,
  ) {
    return this.productService.restore(
      id,
    );
  }
  // =====================================================
  // HARD DELETE PRODUCT
  // SUPER ADMIN ONLY
  // =====================================================

  @Delete(':id/permanent')
  @Roles(
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.DELETE_PRODUCT,
  )
  async hardDelete(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,
  ) {
    return this.productService.hardDelete(
      id,
    );
  }

  // =====================================================
  // ADD PRODUCT IMAGES
  // =====================================================

  @Post(':id/images')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  @UseInterceptors(
    FilesInterceptor('files', 10),
  )
  async addImages(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,

    @UploadedFiles()
    files?: Express.Multer.File[],
  ) {
    return this.productService.addImages(
      id,
      files ?? [],
    );
  }

  // =====================================================
  // DELETE PRODUCT IMAGE
  // =====================================================

  @Delete(':id/images')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  async deleteImage(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,

    @Body()
    deleteProductImageDto: DeleteProductImageDto,
  ) {
    return this.productService.deleteImage(
      id,
      deleteProductImageDto,
    );
  }

  // =====================================================
  // REPLACE PRODUCT IMAGE
  // =====================================================

  @Patch(':id/images')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  @UseInterceptors(
    FileInterceptor('file'),
  )
  async replaceImage(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,

    @Body()
    replaceProductImageDto: ReplaceProductImageDto,

    @UploadedFile()
    file: Express.Multer.File,
  ) {
    return this.productService.replaceImage(
      id,
      replaceProductImageDto,
      file,
    );
  }

  // =====================================================
  // SET MAIN PRODUCT IMAGE
  // =====================================================

  @Patch(':id/images/main')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  async setMainImage(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,

    @Body()
    setMainProductImageDto: SetMainProductImageDto,
  ) {
    return this.productService.setMainImage(
      id,
      setMainProductImageDto,
    );
  }

  // =====================================================
  // DEACTIVATE PRODUCT
  // =====================================================

  @Patch(':id/deactivate')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  async deactivate(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,
  ) {
    return this.productService.deactivate(
      id,
    );
  }

  // =====================================================
  // ACTIVATE PRODUCT
  // =====================================================

  @Patch(':id/activate')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  async activate(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,
  ) {
    return this.productService.activate(
      id,
    );
  }

  // =====================================================
  // INCREASE STOCK
  // =====================================================

  @Patch(':id/stock/increase')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  async increaseStock(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,
    @Body()
    increaseStockDto: IncreaseStockDto,
  ) {
    return this.productService.increaseStock(
      id,
      increaseStockDto,
    );
  }

  // =====================================================
  // DECREASE STOCK
  // =====================================================

  @Patch(':id/stock/decrease')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  async decreaseStock(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,

    @Body()
    decreaseStockDto: DecreaseStockDto,
  ) {
    return this.productService.decreaseStock(
      id,
      decreaseStockDto,
    );
  }

  // =====================================================
  // SET STOCK
  // =====================================================

  @Patch(':id/stock')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  async setStock(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,

    @Body()
    setStockDto: SetStockDto,
  ) {
    return this.productService.setStock(
      id,
      setStockDto,
    );
  }

  // =====================================================
  // UPDATE PRICE
  // =====================================================

  @Patch(':id/price')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
  )
  @Permissions(
    Permission.UPDATE_PRODUCT,
  )
  async updatePrice(
    @Param(
      'id',
      ParseObjectIdPipe,
    )
    id: string,

    @Body()
    updateProductPriceDto: UpdateProductPriceDto,
  ) {
    return this.productService.updatePrice(
      id,
      updateProductPriceDto,
    );
  }
}


























/*import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';

import { ProductService } from './product.service';

import { CreateProductDto, DecreaseStockDto, DeleteProductImageDto, GetProductsDto, IncreaseStockDto, ReplaceProductImageDto, SetMainProductImageDto, SetStockDto, UpdateProductDto, UpdateProductPriceDto } from './dto/product.dto';


import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Role } from '../../common/enums/user.enums';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { LowerCasePipe, TrimPipe } from '../../common/pipes/common.pipe';

@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
  ) {}
@Post('create')
@Roles(Role.ADMIN)
@UseInterceptors(
  FilesInterceptor('files', 10),
)
async create(
  @Body(new TrimPipe(),new LowerCasePipe())
  createProductDto: CreateProductDto,

  @CurrentUser('sub')
  userId: string,

  @UploadedFiles()
  files?: Express.Multer.File[],
) {
  return this.productService.create(
    createProductDto,
    userId,
    files ?? [],
  );
}
@Get()
async findAll(
  @Query()
  getProductsDto: GetProductsDto,
) {
  return this.productService.findAll(
    getProductsDto,
  );
}
@Get(':id')
async findById(
  @Param('id',ParseObjectIdPipe) id: string,
) {
  return this.productService.findById(id);
}
@Patch(':id')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
@UseInterceptors(
  FilesInterceptor('files', 10),
)
async update(
  @Param('id') id: string,

  @Body()
  updateProductDto: UpdateProductDto,

  @CurrentUser('sub')
  userId: string,
  
  @UploadedFiles()
  files?: Express.Multer.File[],
) {
  return this.productService.update(
    id,
    updateProductDto,
    userId,
    files ?? [],
  );
}
@Delete(':id')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async delete(
  @Param('id') id: string,
) {
  return this.productService.delete(id);
}
@Patch(':id/restore')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async restore(
  @Param('id') id: string,
) {
  return this.productService.restore(id);
}
@Delete(':id/permanent')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async hardDelete(
  @Param('id') id: string,
) {
  return this.productService.hardDelete(id);
}
@Post(':id/images')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
@UseInterceptors(
  FilesInterceptor('files', 10),
)
async addImages(
  @Param('id') id: string,
  @UploadedFiles()
  files?: Express.Multer.File[],
) {
  return this.productService.addImages(
    id,
    files ?? [],
  );
}
@Delete(':id/images')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async deleteImage(
  @Param('id') id: string,
  @Body()
  deleteProductImageDto: DeleteProductImageDto,
) {
  return this.productService.deleteImage(
    id,
    deleteProductImageDto,
  );
}
@Patch(':id/images')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
@UseInterceptors(
  FileInterceptor('file'),
)
async replaceImage(
  @Param('id') id: string,
  @Body()
  replaceProductImageDto: ReplaceProductImageDto,
  @UploadedFile()
  file: Express.Multer.File,
) {
  return this.productService.replaceImage(
    id,
    replaceProductImageDto,
    file,
  );
}
@Patch(':id/images/main')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async setMainImage(
  @Param('id') id: string,
  @Body()
  setMainProductImageDto: SetMainProductImageDto,
) {
  return this.productService.setMainImage(
    id,
    setMainProductImageDto,
  );
}
@Patch(':id/deactivate')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async deactivate(
  @Param('id') id: string,
) {
  return this.productService.deactivate(
    id,
  );
}
@Patch(':id/activate')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async activate(
  @Param('id') id: string,
) {
  return this.productService.activate(
    id,
  );
}
@Patch(':id/stock/increase')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async increaseStock(
  @Param('id') id: string,
  @Body()
  increaseStockDto: IncreaseStockDto,
) {
  return this.productService.increaseStock(
    id,
    increaseStockDto,
  );
}
@Patch(':id/stock/decrease')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async decreaseStock(
  @Param('id') id: string,
  @Body()
  decreaseStockDto: DecreaseStockDto,
) {
  return this.productService.decreaseStock(
    id,
    decreaseStockDto,
  );
}
@Patch(':id/stock')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async setStock(
  @Param('id') id: string,
  @Body() setStockDto: SetStockDto,
) {
  return this.productService.setStock(
    id,
    setStockDto,
  );
}
@Patch(':id/price')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async updatePrice(
  @Param('id') id: string,
  @Body()
  updateProductPriceDto: UpdateProductPriceDto,
) {
  return this.productService.updatePrice(
    id,
    updateProductPriceDto,
  );
}
}*/
