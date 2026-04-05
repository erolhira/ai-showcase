import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * JWT payload interface matching the structure stored in tokens
 */
export interface JwtPayload {
  /** User ID (subject claim) */
  sub: string;
  /** User email address */
  email: string;
  /** User role (USER or ADMIN) */
  role: string;
}

/**
 * Custom parameter decorator to extract the current authenticated user from the request.
 * This decorator retrieves the user object that was attached to the request by the JWT strategy.
 *
 * @example
 * ```typescript
 * @Get('profile')
 * getProfile(@CurrentUser() user: JwtPayload) {
 *   return user;
 * }
 * ```
 *
 * @param data - Optional property name to extract from the user object
 * @param ctx - Execution context containing the request
 * @returns The user object or a specific property if data is provided
 */
export const CurrentUser = createParamDecorator(
  (data: keyof JwtPayload | undefined, ctx: ExecutionContext): JwtPayload | string => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as JwtPayload;

    return data ? user[data] : user;
  },
);
