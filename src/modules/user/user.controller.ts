import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, Query }
 from '@nestjs/common';
import { UserService } from './user.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminResetPasswordDto, GetUsersDto, UpdateProfileDto, UpdateUserRoleDto, UpdateUserStatusDto }
 from './dto/user.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/user.enums';


@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

@Patch('profile')
updateProfile(
  @CurrentUser('sub') userId: string,
  @Body() updateProfileDto: UpdateProfileDto,
) {
  return this.userService.updateProfile(
    userId,
    updateProfileDto,
  );
}
@Post('profile/image')
@UseInterceptors(FileInterceptor('file'))
uploadProfileImage(
  @CurrentUser('sub') userId: string,

  @UploadedFile()
  file: Express.Multer.File,
) {
  return this.userService.uploadProfileImage(
    userId,
    file,
  );
}
@Delete('profile/image/delete')
deleteProfileImage(
  @CurrentUser('sub') userId: string,
) {
  return this.userService.deleteProfileImage(
    userId,
  );
}
@Get('getAllUsers')
@Roles(Role.ADMIN)
getAllUsers(
  @Query() getUsersDto: GetUsersDto,
) {
  return this.userService.getAllUsers({
    page: getUsersDto.page,
    limit: getUsersDto.limit,
    search: getUsersDto.search,

    searchFields: [
      'firstName',
      'lastName',
      'email',
      'phone',
    ],

    sort: {
      createdAt: -1,
    },
  });
}
@Get('getUserById/:id')
@Roles(Role.ADMIN)
getUserById(
  @Param('id') userId: string,
) {
  return this.userService.getUserById(
    userId,
  );
}
@Patch(':id/status')
@Roles(Role.ADMIN)
updateUserStatus(
  @Param('id') userId: string,
  @Body() updateUserStatusDto: UpdateUserStatusDto,
) {
  return this.userService.updateUserStatus(
    userId,
    updateUserStatusDto,
  );
}
@Patch(':id/role')
@Roles(Role.ADMIN)
updateUserRole(
  @Param('id') userId: string,
  @Body() updateUserRoleDto: UpdateUserRoleDto,
) {
  return this.userService.updateUserRole(
    userId,
    updateUserRoleDto,
  );
}

  /*@Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(+id);
  }*/
}
