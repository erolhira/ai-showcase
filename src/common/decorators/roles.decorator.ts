import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

/**
 * Metadata key for storing required roles
 */
export const ROLES_KEY = 'roles';

/**
 * Decorator to specify required roles for accessing a route or controller.
 * Works in conjunction with the RolesGuard to enforce role-based access control.
 *
 * @example
 * ```typescript
 * @Roles(Role.ADMIN)
 * @Get('admin-only')
 * getAdminData() {
 *   return 'This is only accessible by admins';
 * }
 * ```
 *
 * @param roles - One or more roles required to access the decorated route
 * @returns Metadata decorator with the specified roles
 */
export const Roles = (...roles: Role[]): ReturnType<typeof SetMetadata> =>
  SetMetadata(ROLES_KEY, roles);
