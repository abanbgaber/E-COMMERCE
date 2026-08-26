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

import { BrandService } from './brand.service';

import { CreateBrandDto, GetBrandsDto, UpdateBrandDto } from './dto/brand.dto';

import { Role } from '../../common/enums/user.enums';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('brands')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Post('create')
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  async create(
    @Body() createBrandDto: CreateBrandDto,
    @CurrentUser('sub') userId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.brandService.create(createBrandDto, userId, file);
  }

  @Get()
  async findAll(@Query() getBrandsDto: GetBrandsDto) {
    return this.brandService.findAll(getBrandsDto);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.brandService.findById(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  async update(
    @Param('id') id: string,
    @Body() updateBrandDto: UpdateBrandDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.brandService.update(id, updateBrandDto, file);
  }
  @Patch(':id/restore')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async restore(@Param('id') id: string) {
    return this.brandService.restore(id);
  }

  @Delete(':id/permanent')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async hardDelete(@Param('id') id: string) {
    return this.brandService.hardDelete(id);
  }
}
