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
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import { CategoryService } from './category.service';
import { Role } from '../../common/enums/user.enums';
import { Roles } from '../../common/decorators/roles.decorator';
import { CategoryQueryDto, CreateCategoryDto, GetCategoriesDto, UpdateCategoryDto } from './dto/category.dto';



import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('categories')
export class CategoryController {
  constructor(
    private readonly categoryService: CategoryService,
  ) {}

  // =========================
  // CREATE
  // =========================

  
 @Post('create')
@Roles(Role.ADMIN)
@UseInterceptors(
  FileInterceptor('file'),
)
async create(
  @Body()
  createCategoryDto: CreateCategoryDto,

  @CurrentUser('sub')
  userId: string,

  @UploadedFile()
  file?: Express.Multer.File,
) {
  return this.categoryService.create(
    createCategoryDto,
    userId,
    file,
  );
}

@Get()
async findAll(
  @Query()
  getCategoriesDto: GetCategoriesDto,
) {
  return this.categoryService.findAll(
    getCategoriesDto,
  );
}

  // =========================
  // GET ALL
  // =========================

  @Get(':id')
async findById(
  @Param('id') id: string,
) {
  return this.categoryService.findById(id);
}
@Patch(':id')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
@UseInterceptors(
  FileInterceptor('file'),
)
async update(
  @Param('id') id: string,
  @Body()
  updateCategoryDto: UpdateCategoryDto,
  @UploadedFile()
  file?: Express.Multer.File,
) {
  return this.categoryService.update(
    id,
    updateCategoryDto,
    file,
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
  return this.categoryService.delete(id);
}
@Patch(':id/restore')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async restore(
  @Param('id') id: string,
) {
  return this.categoryService.restore(id);
}
@Delete(':id/permanent')
@Roles(
  Role.ADMIN,
  Role.SUPER_ADMIN,
)
async hardDelete(
  @Param('id') id: string,
) {
  return this.categoryService.hardDelete(id);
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
  UseGuards,
} from '@nestjs/common';

import { CategoryService } from './category.service';



import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Role } from '../../common/enums/user.enums';
import { Roles } from '../../common/decorators/roles.decorator';
import { CategoryQueryDto, CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';


@Controller('categories')
export class CategoryController {
  constructor(
    private readonly categoryService: CategoryService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async create(
    @Body() createCategoryDto: CreateCategoryDto,
  ) {
    return this.categoryService.create(
      createCategoryDto,
    );
  }

  @Get()
  async findAll(
    @Query() queryDto: CategoryQueryDto,
  ) {
    return this.categoryService.findAll(
      queryDto,
    );
  }

  @Get(':id')
  async findById(
    @Param('id') id: string,
  ) {
    return this.categoryService.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoryService.update(
      id,
      updateCategoryDto,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async remove(
    @Param('id') id: string,
  ) {
    return this.categoryService.remove(id);
  }

  @Patch(':id/restore')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async restore(
    @Param('id') id: string,
  ) {
    return this.categoryService.restore(id);
  }
}*/