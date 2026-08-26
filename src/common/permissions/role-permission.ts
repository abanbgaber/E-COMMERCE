import { Permission } from '../enums/permission.enums';
import { Role } from '../enums/user.enums';

export const ROLE_PERMISSIONS: Record<
  Role,
  Permission[]
> = {
  // =========================
  // SUPER ADMIN
  // =========================

  [Role.SUPER_ADMIN]: Object.values(
    Permission,
  ),

  // =========================
  // ADMIN
  // =========================

  [Role.ADMIN]: [
    Permission.READ_USER,

    Permission.READ_CATEGORY,
    Permission.CREATE_CATEGORY,
    Permission.UPDATE_CATEGORY,
    Permission.DELETE_CATEGORY,

    Permission.READ_BRAND,
    Permission.CREATE_BRAND,
    Permission.UPDATE_BRAND,
    Permission.DELETE_BRAND,

    Permission.READ_PRODUCT,
    Permission.CREATE_PRODUCT,
    Permission.UPDATE_PRODUCT,
    Permission.DELETE_PRODUCT,

    Permission.READ_ORDER,
    Permission.UPDATE_ORDER,
    Permission.UPDATE_ORDER_STATUS,
  ],

  // =========================
  // CUSTOMER
  // =========================

  [Role.CUSTOMER]: [
    Permission.READ_PRODUCT,
    Permission.READ_CATEGORY,
    Permission.READ_BRAND,

    Permission.READ_ORDER,
    Permission.UPDATE_ORDER,
    Permission.CANCEL_ORDER,
  ],
}