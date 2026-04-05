# GitHub Copilot Workspace Instructions

This document provides context and conventions for GitHub Copilot when working with the NestJS Showcase project.

## Project Overview

This is a production-ready NestJS application demonstrating best practices for:
- REST API development with TypeScript
- JWT-based authentication
- Role-based access control (RBAC)
- Prisma ORM with PostgreSQL
- Comprehensive validation and error handling
- OpenAPI/Swagger documentation

## Technology Stack

- **Framework**: NestJS 10+
- **Language**: TypeScript 5+ (strict mode enabled)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Passport.js with JWT strategy
- **Validation**: class-validator + class-transformer
- **Documentation**: @nestjs/swagger (OpenAPI 3)
- **Testing**: Jest + Supertest

## Code Conventions

### TypeScript Standards
- **Strict Mode**: All TypeScript strict options enabled
- **No `any`**: Never use the `any` type; use proper typing or `unknown` if truly dynamic
- **Explicit Return Types**: All methods must have explicit return type annotations
- **JSDoc Comments**: Every class, method, and DTO field must have descriptive JSDoc comments

### Naming Patterns
- **Files**: kebab-case (e.g., `auth.service.ts`, `create-user.dto.ts`)
- **Classes**: PascalCase (e.g., `AuthService`, `CreateUserDto`)
- **Methods**: camelCase (e.g., `createUser`, `findAll`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `ROLES_KEY`, `IS_PUBLIC_KEY`)
- **Interfaces**: PascalCase, no `I` prefix (e.g., `JwtPayload`, not `IJwtPayload`)
- **Variables**: camelCase, descriptive names (e.g., `currentUser`, not `cu`)

### Module Structure
Each feature module follows this structure:
```
modules/
├── feature-name/
│   ├── feature-name.controller.ts
│   ├── feature-name.service.ts
│   ├── feature-name.module.ts
│   ├── dto/
│   │   ├── create-feature.dto.ts
│   │   └── update-feature.dto.ts
│   └── entities/
│       └── feature.entity.ts
```

### DTOs (Data Transfer Objects)

DTOs must follow these rules:
1. Use `class-validator` decorators with descriptive error messages
2. Use `@ApiProperty()` from `@nestjs/swagger` for all properties
3. Provide example values in `@ApiProperty()`
4. Include JSDoc comments describing each field
5. Export as classes (not interfaces) to enable runtime validation

Example:
```typescript
export class CreateUserDto {
  /**
   * User's email address (must be valid and unique)
   * @example user@example.com
   */
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
  })
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;
}
```

### Services

Services follow the repository pattern:
1. Inject `PrismaService` for database access
2. Return typed entities, never raw Prisma models
3. Use descriptive method names: `findAll()`, `findOne()`, `create()`, `update()`, `remove()`
4. Handle authorization checks within service methods
5. Throw appropriate NestJS exceptions: `NotFoundException`, `ForbiddenException`, `ConflictException`

### Controllers

Controllers handle HTTP requests:
1. Use `@ApiTags()` to group endpoints in Swagger
2. Use `@ApiBearerAuth()` for protected routes
3. Use `@ApiOperation()` and `@ApiResponse()` for documentation
4. Extract user from request with `@CurrentUser()` decorator
5. Apply `@Roles()` decorator for role-based access control
6. Use `@Public()` decorator to bypass authentication

### Guards and Authentication

Global guards are applied in this order:
1. **JwtAuthGuard**: Validates JWT tokens (can be bypassed with `@Public()`)
2. **RolesGuard**: Checks user roles (uses `@Roles()` decorator)
3. **ThrottlerGuard**: Rate limiting (10 requests per minute by default)

### Error Handling

All errors are caught by the global `HttpExceptionFilter`:
- Returns consistent error structure: `{ statusCode, message, timestamp, path }`
- Handles Prisma errors (unique constraints → 409, not found → 404)
- Logs errors with context

### Environment Variables

All environment variables must be:
1. Defined in `.env.example` with inline comments
2. Validated in `AppModule` using Joi schema
3. Accessed via typed configuration modules (`app.config.ts`, `jwt.config.ts`, etc.)
4. Never hardcoded; always use `ConfigService`

## Adding a New Module

When adding a new feature module, follow these steps:

1. **Generate module structure**:
   ```bash
   nest g module modules/feature-name
   nest g service modules/feature-name
   nest g controller modules/feature-name
   ```

2. **Create DTOs** in `modules/feature-name/dto/`:
   - `create-feature.dto.ts`
   - `update-feature.dto.ts`
   - Apply validation decorators and Swagger annotations

3. **Create entity** in `modules/feature-name/entities/`:
   - Use `class-transformer`'s `@Exclude()` for sensitive fields

4. **Update Prisma schema** if needed:
   - Add model in `prisma/schema.prisma`
   - Run `npx prisma migrate dev`

5. **Implement service**:
   - Inject `PrismaService`
   - Implement CRUD methods
   - Add authorization checks

6. **Implement controller**:
   - Add Swagger decorators
   - Apply guards (`@Roles()`, `@Public()`)
   - Use `@CurrentUser()` for auth context

7. **Write tests**:
   - Unit tests: `feature.service.spec.ts` with mocked Prisma
   - E2E tests: `feature.e2e-spec.ts` with real requests

8. **Import module** in `AppModule`

## Common Patterns

### Accessing Current User
```typescript
@Get('profile')
getProfile(@CurrentUser() user: JwtPayload) {
  return user;
}
```

### Role-Based Access Control
```typescript
@Roles(Role.ADMIN)
@Get('admin-only')
getAdminData() {
  return 'Admin data';
}
```

### Public Routes
```typescript
@Public()
@Get('public')
getPublicData() {
  return 'Public data';
}
```

### Pagination
```typescript
async findAll(
  @Query('page', new ParseIntPipe({ optional: true })) page?: number,
  @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
) {
  const actualPage = page && page > 0 ? page : 1;
  const actualLimit = limit && limit > 0 ? limit : 10;
  const skip = (actualPage - 1) * actualLimit;

  return this.service.findAll({ skip, take: actualLimit });
}
```

## Testing Conventions

### Unit Tests
- Mock all dependencies (especially `PrismaService`)
- Test happy paths and error cases
- Use descriptive test names: `should [expected behavior] when [condition]`

### E2E Tests
- Test complete request/response cycles
- Use unique test data (timestamps in emails)
- Clean up test data when necessary
- Test authentication flows

## Security Best Practices

1. **Never expose sensitive data**:
   - Use `@Exclude()` on `passwordHash` fields
   - Never return raw database models

2. **Always validate input**:
   - Global `ValidationPipe` enabled
   - DTO validation with `class-validator`

3. **Authorization checks**:
   - Verify user identity in service methods
   - Check roles with `RolesGuard`
   - Validate ownership (e.g., user can only update own profile)

4. **Environment security**:
   - Never commit `.env` files
   - Validate all env vars on startup
   - Use strong JWT secrets in production

## Swagger Documentation

All endpoints must have:
- `@ApiOperation()` with clear summary
- `@ApiResponse()` for all possible status codes
- `@ApiProperty()` on all DTO fields
- `@ApiBearerAuth()` for protected routes
- Descriptive error messages in response documentation

## Code Quality

Before committing:
1. Run `npm run lint` to check code style
2. Run `npm run format` to format code
3. Run `npm run test` to run unit tests
4. Run `npm run test:e2e` to run E2E tests
5. Ensure 80%+ code coverage

## GitHub Copilot Usage Tips

When using GitHub Copilot with this project:

1. **Leverage JSDoc comments**: They provide context for better suggestions
2. **Use descriptive variable names**: They help Copilot understand intent
3. **Follow existing patterns**: Copilot learns from surrounding code
4. **Trust but verify**: Always review and test generated code
5. **Maintain consistency**: Match the style and structure of existing code

## Additional Resources

- NestJS Documentation: https://docs.nestjs.com
- Prisma Documentation: https://www.prisma.io/docs
- TypeScript Handbook: https://www.typescriptlang.org/docs
- Class Validator: https://github.com/typestack/class-validator
