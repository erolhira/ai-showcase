import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { JwtPayload } from '../decorators/current-user.decorator';

/**
 * Role-based access control guard that checks if the authenticated user has required roles.
 * Works in conjunction with the @Roles() decorator.
 *
 * @remarks
 * This guard should be applied globally or on specific routes that need role-based protection.
 * It reads the roles metadata set by the @Roles() decorator and compares it with the user's role.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  /**
   * Determines if the current user has the required roles to access the route.
   *
   * @param context - Execution context containing request metadata and user information
   * @returns True if the user has the required roles, throws ForbiddenException otherwise
   * @throws ForbiddenException if the user lacks the required roles
   */
  canActivate(context: ExecutionContext): boolean {
    // Get required roles from route metadata
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // If no roles are required, allow access
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Extract user from request (set by JWT strategy)
    const request = context.switchToHttp().getRequest();
    const user = request.user as JwtPayload;

    // Check if user has any of the required roles
    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      throw new ForbiddenException('Insufficient permissions to access this resource');
    }

    return true;
  }
}
