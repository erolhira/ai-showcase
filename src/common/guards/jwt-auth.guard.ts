import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

/**
 * JWT authentication guard that protects routes by validating JWT tokens.
 * Can be bypassed for routes marked with the @Public() decorator.
 *
 * @remarks
 * This guard is typically applied globally in the application.
 * Routes that should be publicly accessible must use the @Public() decorator.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  /**
   * Determines if the current request can proceed.
   * Checks if the route is marked as public before enforcing authentication.
   *
   * @param context - Execution context containing request metadata
   * @returns True if the request can proceed, false otherwise
   */
  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    // Check if route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // Otherwise, proceed with JWT validation
    return super.canActivate(context) as boolean | Promise<boolean>;
  }
}
