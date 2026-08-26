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
import {
  CreateCategoryDto,
  GetCategoriesDto,
  UpdateCategoryDto,
} from './dto/category.dto';

import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post('create')
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  async create(
    @Body()
    createCategoryDto: CreateCategoryDto,

    @CurrentUser('sub')
    userId: string,

    @UploadedFile()
    file?: Express.Multer.File,
  ) {
    return this.categoryService.create(createCategoryDto, userId, file);
  }

  @Get()
  async findAll(
    @Query()
    getCategoriesDto: GetCategoriesDto,
  ) {
    return this.categoryService.findAll(getCategoriesDto);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.categoryService.findById(id);
  }
  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  async update(
    @Param('id') id: string,
    @Body()
    updateCategoryDto: UpdateCategoryDto,
    @UploadedFile()
    file?: Express.Multer.File,
  ) {
    return this.categoryService.update(id, updateCategoryDto, file);
  }
  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async delete(@Param('id') id: string) {
    return this.categoryService.delete(id);
  }
  @Patch(':id/restore')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async restore(@Param('id') id: string) {
    return this.categoryService.restore(id);
  }
  @Delete(':id/permanent')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async hardDelete(@Param('id') id: string) {
    return this.categoryService.hardDelete(id);
  }
}
