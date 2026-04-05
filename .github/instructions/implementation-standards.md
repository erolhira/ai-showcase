# Implementation Standards

This document defines the mandatory implementation standards for all code in this NestJS monolith project. All developers and AI assistants must follow these rules without exception.

---

## ARCHITECTURE & MODULE RULES

### 1. Module Structure
Every domain feature must live in its own NestJS module containing at minimum:
- Module file (`*.module.ts`)
- Controller file (`*.controller.ts`)
- Service file (`*.service.ts`)
- DTO folder (`dto/`)
- Spec files (`*.spec.ts` for controller and service)

**Example structure:**
```
src/posts/
├── posts.module.ts
├── posts.controller.ts
├── posts.service.ts
├── posts.controller.spec.ts
├── posts.service.spec.ts
├── dto/
│   ├── create-post.dto.ts
│   ├── update-post.dto.ts
│   ├── post-response.dto.ts
│   └── index.ts
└── index.ts
```

### 2. Controller Responsibility
Controllers handle **only** HTTP concerns:
- Request validation (via DTOs)
- Request parameter extraction
- Response transformation
- HTTP status code management

**Zero business logic is permitted in controllers.**

✅ **Correct:**
```typescript
@Post()
async create(@Body() dto: CreatePostDto): Promise<PostResponseDto> {
  const post = await this.postsService.create(dto);
  return this.toResponseDto(post);
}
```

❌ **Incorrect:**
```typescript
@Post()
async create(@Body() dto: CreatePostDto): Promise<PostResponseDto> {
  // ❌ Business logic in controller
  if (dto.title.length < 3) {
    throw new BadRequestException('Title too short');
  }
  const post = await this.prisma.post.create({ data: dto });
  return post;
}
```

### 3. Service Responsibility
Services own **all** business logic. They must be:
- Stateless (no instance properties that change over time)
- Injectable via NestJS dependency injection
- Focused on a single domain responsibility

### 4. Data Access Layer
Only services with injected `PrismaService` may touch the database.

**Rules:**
- No raw SQL queries unless absolutely necessary (use Prisma Client)
- Services inject `PrismaService`, not controllers
- All database operations must be in service methods
- Use Prisma's type-safe query methods

✅ **Correct:**
```typescript
@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Post> {
    return this.prisma.post.findUnique({ where: { id } });
  }
}
```

❌ **Incorrect:**
```typescript
// ❌ Controller accessing database directly
@Controller('posts')
export class PostsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.prisma.post.findUnique({ where: { id } });
  }
}
```

### 5. DTO Validation
DTOs must use `class-validator` decorators for every field.

**Rules:**
- No plain TypeScript interfaces as request bodies
- All fields must have appropriate validators
- Use `@ApiProperty()` from `@nestjs/swagger` for API documentation

✅ **Correct:**
```typescript
export class CreatePostDto {
  @ApiProperty({ description: 'Post title', minLength: 3, maxLength: 200 })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(200)
  title: string;

  @ApiProperty({ description: 'Post content' })
  @IsString()
  @IsNotEmpty()
  content: string;
}
```

❌ **Incorrect:**
```typescript
// ❌ Plain interface without validation
export interface CreatePostDto {
  title: string;
  content: string;
}
```

### 6. Model Exposure
Never return Prisma models directly from controllers.

**Rules:**
- Always use response DTOs or mapper functions
- Never expose internal fields (passwords, tokens, soft-deleted flags)
- Transform Prisma models to API-safe response objects

✅ **Correct:**
```typescript
@Get(':id')
async findOne(@Param('id') id: string): Promise<PostResponseDto> {
  const post = await this.postsService.findById(id);
  return this.toResponseDto(post); // ✅ Transform to DTO
}

private toResponseDto(post: Post): PostResponseDto {
  return {
    id: post.id,
    title: post.title,
    content: post.content,
    createdAt: post.createdAt,
  };
}
```

❌ **Incorrect:**
```typescript
@Get(':id')
async findOne(@Param('id') id: string): Promise<Post> {
  return this.postsService.findById(id); // ❌ Exposing Prisma model
}
```

### 7. Circular Dependencies
Circular dependencies between modules are **strictly forbidden**.

**Rules:**
- Use `forwardRef()` only as a last resort
- If `forwardRef()` is used, document the reason in a code comment
- Prefer refactoring to eliminate circular dependencies

```typescript
// ⚠️ Only if absolutely unavoidable
@Module({
  imports: [
    forwardRef(() => UsersModule), // Document why this is necessary
  ],
})
export class AuthModule {}
```

---

## NAMING CONVENTIONS

### 8. File Naming
All files must use **kebab-case**.

**Examples:**
- `user-profile.service.ts` ✅
- `UserProfile.service.ts` ❌
- `user_profile.service.ts` ❌

### 9. Class Naming
All classes must use **PascalCase**.

**Examples:**
- `UserProfileService` ✅
- `userProfileService` ❌
- `user_profile_service` ❌

### 10. Variable and Function Naming
All variables and functions must use **camelCase**.

**Examples:**
- `getUserProfile()` ✅
- `GetUserProfile()` ❌
- `get_user_profile()` ❌

### 11. Module Folder Naming
Module folder names must mirror the NestJS module class name prefix.

**Examples:**
- Folder: `auth/` → Class: `AuthModule` ✅
- Folder: `user-management/` → Class: `UserManagementModule` ✅
- Folder: `Auth/` → Class: `AuthModule` ❌ (wrong case)

### 12. Request DTO Naming
Request DTOs must follow the pattern: `<Action><Resource>Dto`

**Examples:**
- `CreatePostDto` ✅
- `UpdateUserDto` ✅
- `LoginUserDto` ✅
- `PostDto` ❌ (missing action)
- `CreateDto` ❌ (missing resource)

### 13. Response DTO Naming
Response DTOs must follow the pattern: `<Resource>ResponseDto`

**Examples:**
- `PostResponseDto` ✅
- `UserResponseDto` ✅
- `PostDto` ❌ (missing "Response")
- `ResponsePostDto` ❌ (wrong order)

### 14. Service Naming
Services must follow the pattern: `<Resource>Service`

**Examples:**
- `PostService` ✅
- `UserService` ✅
- `AuthService` ✅
- `PostsService` ❌ (avoid plural)

### 15. Controller Naming
Controllers must follow the pattern: `<Resource>Controller`

**Examples:**
- `PostController` ✅
- `UserController` ✅
- `AuthController` ✅
- `PostsController` ❌ (avoid plural)

---

## ERROR HANDLING

### 16. HTTP Exceptions
Use NestJS built-in HTTP exception classes **exclusively**.

**Available exceptions:**
- `NotFoundException` (404)
- `BadRequestException` (400)
- `UnauthorizedException` (401)
- `ForbiddenException` (403)
- `ConflictException` (409)
- `InternalServerErrorException` (500)

✅ **Correct:**
```typescript
if (!user) {
  throw new NotFoundException(`User with ID ${id} not found`);
}
```

❌ **Incorrect:**
```typescript
if (!user) {
  throw new Error('User not found'); // ❌ Plain Error
}
```

### 17. No Plain Error Objects
Never throw plain `Error` objects from services or controllers.

**Rule:** All exceptions thrown must be NestJS HTTP exceptions or custom exception classes that extend HTTP exceptions.

### 18. Promise Error Handling
All async operations must have proper error handling.

**Rules:**
- No floating promises (enable `no-floating-promises` ESLint rule)
- All promises must be awaited
- Unhandled promise rejections must be caught and rethrown as HTTP exceptions

✅ **Correct:**
```typescript
async updatePost(id: string, dto: UpdatePostDto): Promise<Post> {
  try {
    const post = await this.findById(id); // Throws NotFoundException if not found
    return await this.prisma.post.update({
      where: { id },
      data: dto,
    });
  } catch (error) {
    if (error instanceof NotFoundException) {
      throw error;
    }
    throw new InternalServerErrorException('Failed to update post');
  }
}
```

### 19. Global Exception Filter
A global exception filter must be registered in `main.ts`.

**Example:**
```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.listen(3000);
}
```

---

## CODE STYLE

### 20. TypeScript Strict Mode
The `any` type is **forbidden**.

**Rules:**
- Enable `strict: true` in `tsconfig.json`
- All variables, parameters, and return types must be explicitly typed
- Use `unknown` instead of `any` when type is truly unknown

✅ **Correct:**
```typescript
async findById(id: string): Promise<Post | null> {
  return this.prisma.post.findUnique({ where: { id } });
}
```

❌ **Incorrect:**
```typescript
async findById(id: any): Promise<any> { // ❌ any types
  return this.prisma.post.findUnique({ where: { id } });
}
```

### 21. Async/Await
All async functions must be properly awaited.

**Rules:**
- No floating promises
- Enable `no-floating-promises` ESLint rule
- Use `await` or `.then()/.catch()` for all promises

❌ **Incorrect:**
```typescript
async someMethod() {
  this.sendEmail(user.email); // ❌ Floating promise
}
```

✅ **Correct:**
```typescript
async someMethod() {
  await this.sendEmail(user.email); // ✅ Awaited
}
```

### 22. Readonly Dependencies
Prefer `readonly` on all injected dependencies in constructors.

✅ **Correct:**
```typescript
constructor(
  private readonly prisma: PrismaService,
  private readonly configService: ConfigService,
) {}
```

❌ **Incorrect:**
```typescript
constructor(
  private prisma: PrismaService, // ❌ Not readonly
) {}
```

### 23. No Magic Strings or Numbers
Use enums, constant objects, or constant files for all reusable values.

✅ **Correct:**
```typescript
// constants/user-roles.ts
export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  MODERATOR = 'moderator',
}

// Usage
if (user.role === UserRole.ADMIN) { ... }
```

❌ **Incorrect:**
```typescript
if (user.role === 'admin') { // ❌ Magic string
  ...
}
```

### 24. Function Length Limit
Maximum function length: **80 lines**.

**Rule:** Refactor functions longer than 80 lines into smaller, focused helper functions.

### 25. File Length Limit
Maximum file length: **1000 lines**.

**Rule:** Refactor files larger than 1000 lines into multiple modules or extract utilities.

---

## DEPENDENCY INJECTION

### 26. Constructor Injection
Always inject dependencies via constructor.

**Rules:**
- Property injection is forbidden except in rare decorator scenarios
- All dependencies must be injected through the constructor
- Use `@Inject()` decorator for custom providers

✅ **Correct:**
```typescript
@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}
}
```

❌ **Incorrect:**
```typescript
@Injectable()
export class PostsService {
  @Inject()
  private prisma: PrismaService; // ❌ Property injection
}
```

### 27. Provider Scope
Scope all providers as `DEFAULT` (singleton) unless documented otherwise.

**Rules:**
- Default scope is singleton (shared across the application)
- Use request-scoped or transient providers only when necessary
- Document the reason in a comment if changing scope

```typescript
// ⚠️ Only if needed
@Injectable({ scope: Scope.REQUEST })
export class UserContextService {
  // This service needs to be request-scoped because it stores
  // request-specific user authentication context
}
```

---

## SUMMARY CHECKLIST

Before committing code, verify:

- [ ] Controllers contain zero business logic
- [ ] All business logic is in services
- [ ] PrismaService is only injected in services
- [ ] DTOs use class-validator decorators
- [ ] Prisma models are never returned directly
- [ ] No circular dependencies exist
- [ ] All files use kebab-case
- [ ] All classes use PascalCase
- [ ] All variables/functions use camelCase
- [ ] DTOs follow `<Action><Resource>Dto` pattern
- [ ] HTTP exceptions are used (no plain Error)
- [ ] No `any` types exist
- [ ] All promises are awaited
- [ ] Dependencies are marked `readonly`
- [ ] No magic strings or numbers
- [ ] Functions are under 80 lines
- [ ] Files are under 1000 lines
- [ ] Constructor injection is used
- [ ] Providers use default scope (or documented reason)

---

**Last Updated:** 2026-04-05
**Version:** 1.1
**Applies to:** All code in this NestJS monolith project
