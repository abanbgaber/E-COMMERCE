import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import {
  Permission,
} from '../../../common/enums/permission.enums';

import {
  PERMISSIONS_KEY,
} from '../../../common/decorators/permission.decorator';

import {
  ROLE_PERMISSIONS,
} from '../../../common/permissions/role-permission';

@Injectable()
export class PermissionsGuard
  implements CanActivate
{
  constructor(
    private readonly reflector: Reflector,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean {
    // =====================================================
    // GET REQUIRED PERMISSIONS
    // =====================================================

    const requiredPermissions =
      this.reflector.getAllAndOverride<
        Permission[]
      >(
        PERMISSIONS_KEY,
        [
          context.getHandler(),
          context.getClass(),
        ],
      );

    // =====================================================
    // NO PERMISSIONS REQUIRED
    // =====================================================

    if (
      !requiredPermissions?.length
    ) {
      return true;
    }

    // =====================================================
    // GET CURRENT USER
    // =====================================================

    const request =
      context
        .switchToHttp()
        .getRequest();

    const user =
      request.user;

    if (!user) {
      throw new ForbiddenException(
        'User not found',
      );
    }

    // =====================================================
    // GET ROLE PERMISSIONS
    // =====================================================

    const userPermissions =
      ROLE_PERMISSIONS[
        user.role
      ] ?? [];

    // =====================================================
    // CHECK PERMISSIONS
    // =====================================================

    const hasPermissions =
      requiredPermissions.every(
        (permission) =>
          userPermissions.includes(
            permission,
          ),
      );

    if (!hasPermissions) {
      throw new ForbiddenException(
        'You do not have permission to perform this action',
      );
    }

    return true;
  }
}