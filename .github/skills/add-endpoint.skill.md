# Skill: Add Endpoint

## Purpose
Add a new HTTP endpoint to an existing NestJS controller with proper validation, guards, service integration, and API documentation.

## When to Use
- Adding a new API operation to an existing resource (e.g., search, bulk operations)
- Implementing a custom action beyond standard CRUD (e.g., publish/unpublish, approve/reject)
- Adding administrative or specialized endpoints

## Prerequisites
- Target module already exists
- Controller file exists
- Service file exists

---

## Step-by-Step Execution

### Step 1: Define Request DTO (if needed)

**If the endpoint requires a request body, create a new DTO.**

**File:** `src/{{MODULE_NAME}}/dto/{{ACTION_NAME}}-{{RESOURCE_NAME}}.dto.ts`

```typescript
import { IsString, IsNotEmpty, IsOptional, IsArray, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class {{ACTION_CLASS_NAME}}{{RESOURCE_CLASS_NAME}}Dto {
  @ApiProperty({
    description: '{{FIELD_DESCRIPTION}}',
    example: '{{EXAMPLE_VALUE}}',
  })
  @IsString()
  @IsNotEmpty()
  {{FIELD_NAME}}: string;

  @ApiPropertyOptional({
    description: '{{OPTIONAL_FIELD_DESCRIPTION}}',
  })
  @IsOptional()
  @IsBoolean()
  {{OPTIONAL_FIELD}}?: boolean;
}
```

**Example:**
```typescript
// src/posts/dto/publish-post.dto.ts
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PublishPostDto {
  @ApiProperty({
    description: 'Whether to publish immediately',
    example: true,
  })
  @IsBoolean()
  publishNow: boolean;

  @ApiPropertyOptional({
    description: 'Optional publication message',
    example: 'Check out my new post!',
  })
  @IsOptional()
  @IsString()
  message?: string;
}
```

**Update DTO barrel:**
```typescript
// src/{{MODULE_NAME}}/dto/index.ts
export * from './{{ACTION_NAME}}-{{RESOURCE_NAME}}.dto';
// ... other exports
```

---

### Step 2: Define Response DTO (if custom response needed)

**If endpoint returns a custom response, create response DTO.**

**File:** `src/{{MODULE_NAME}}/dto/{{ACTION_NAME}}-{{RESOURCE_NAME}}-response.dto.ts`

```typescript
import { ApiProperty } from '@nestjs/swagger';

export class {{ACTION_CLASS_NAME}}{{RESOURCE_CLASS_NAME}}ResponseDto {
  @ApiProperty({ description: '{{FIELD_DESCRIPTION}}' })
  {{FIELD_NAME}}: {{FIELD_TYPE}};

  @ApiProperty({ description: 'Success message' })
  message: string;
}
```

**Example:**
```typescript
// src/posts/dto/publish-post-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class PublishPostResponseDto {
  @ApiProperty({ description: 'Published post ID' })
  postId: string;

  @ApiProperty({ description: 'Publication timestamp' })
  publishedAt: Date;

  @ApiProperty({ description: 'Success message' })
  message: string;
}
```

---

### Step 3: Implement Service Method

**Add method to service file.**

**File:** `src/{{MODULE_NAME}}/{{MODULE_NAME}}.service.ts`

```typescript
/**
 * {{METHOD_DESCRIPTION}}
 * @param {{PARAM_NAME}} - {{PARAM_DESCRIPTION}}
 * @returns {{RETURN_DESCRIPTION}}
 * @throws {NotFoundException} When {{NOT_FOUND_CONDITION}}
 * @throws {BadRequestException} When {{VALIDATION_CONDITION}}
 */
async {{METHOD_NAME}}(
  {{PARAM_NAME}}: {{PARAM_TYPE}},
  dto: {{DTO_CLASS_NAME}},
): Promise<{{RETURN_TYPE}}> {
  // Validate preconditions
  const {{ENTITY_VAR}} = await this.findById({{PARAM_NAME}});

  // Validate business rules
  if ({{BUSINESS_RULE_VIOLATION}}) {
    throw new BadRequestException('{{ERROR_MESSAGE}}');
  }

  // Perform business logic
  {{BUSINESS_LOGIC}}

  // Save changes
  return await this.prisma.{{MODEL_LOWERCASE}}.update({
    where: { id: {{PARAM_NAME}} },
    data: {{UPDATE_DATA}},
  });
}
```

**Example:**
```typescript
// Add to src/posts/posts.service.ts

/**
 * Publish a post
 * @param id - Post ID
 * @param dto - Publish options
 * @returns Published post
 * @throws {NotFoundException} When post not found
 * @throws {BadRequestException} When post is already published
 */
async publish(id: string, dto: PublishPostDto): Promise<Post> {
  const post = await this.findById(id);

  if (post.published) {
    throw new BadRequestException('Post is already published');
  }

  return await this.prisma.post.update({
    where: { id },
    data: {
      published: true,
      publishedAt: dto.publishNow ? new Date() : null,
    },
  });
}
```

---

### Step 4: Add Controller Endpoint

**Choose the appropriate HTTP method:**
- **GET** - Retrieving data, no side effects
- **POST** - Creating resource or triggering action with body
- **PUT** - Full update of resource
- **PATCH** - Partial update or state change
- **DELETE** - Removing resource

#### GET Endpoint Template

```typescript
@Get('{{ROUTE_PATH}}')
@ApiOperation({ summary: '{{OPERATION_SUMMARY}}' })
@ApiResponse({
  status: 200,
  description: '{{SUCCESS_DESCRIPTION}}',
  type: {{RESPONSE_DTO_CLASS}},
})
@ApiResponse({ status: 404, description: '{{RESOURCE_NAME}} not found' })
async {{METHOD_NAME}}(
  @Param('{{PARAM_NAME}}') {{PARAM_VAR}}: string,
  @Query() query: {{QUERY_DTO_CLASS}},
): Promise<{{RESPONSE_DTO_CLASS}}> {
  const result = await this.{{SERVICE_VAR}}.{{SERVICE_METHOD}}({{PARAM_VAR}}, query);
  return this.toResponseDto(result);
}
```

**Example:**
```typescript
@Get(':id/preview')
@ApiOperation({ summary: 'Get post preview' })
@ApiResponse({ status: 200, type: PostPreviewResponseDto })
async getPreview(@Param('id') id: string): Promise<PostPreviewResponseDto> {
  const preview = await this.postsService.generatePreview(id);
  return {
    id: preview.id,
    title: preview.title,
    excerpt: preview.content.substring(0, 200),
    author: preview.author.name,
  };
}
```

#### POST Endpoint Template

```typescript
@Post('{{ROUTE_PATH}}')
@HttpCode(HttpStatus.{{STATUS_CODE}})
@ApiOperation({ summary: '{{OPERATION_SUMMARY}}' })
@ApiResponse({
  status: {{STATUS_CODE}},
  description: '{{SUCCESS_DESCRIPTION}}',
  type: {{RESPONSE_DTO_CLASS}},
})
@ApiResponse({ status: 400, description: 'Invalid input' })
async {{METHOD_NAME}}(
  @Param('{{PARAM_NAME}}') {{PARAM_VAR}}: string,
  @Body() dto: {{REQUEST_DTO_CLASS}},
): Promise<{{RESPONSE_DTO_CLASS}}> {
  const result = await this.{{SERVICE_VAR}}.{{SERVICE_METHOD}}({{PARAM_VAR}}, dto);
  return this.toResponseDto(result);
}
```

**Example:**
```typescript
@Post(':id/publish')
@HttpCode(HttpStatus.OK)
@ApiOperation({ summary: 'Publish a post' })
@ApiResponse({ status: 200, description: 'Post published', type: PublishPostResponseDto })
@ApiResponse({ status: 400, description: 'Post already published' })
@ApiResponse({ status: 404, description: 'Post not found' })
async publish(
  @Param('id') id: string,
  @Body() dto: PublishPostDto,
): Promise<PublishPostResponseDto> {
  const post = await this.postsService.publish(id, dto);
  return {
    postId: post.id,
    publishedAt: post.publishedAt,
    message: 'Post published successfully',
  };
}
```

#### PATCH Endpoint Template

```typescript
@Patch('{{ROUTE_PATH}}')
@ApiOperation({ summary: '{{OPERATION_SUMMARY}}' })
@ApiResponse({
  status: 200,
  description: '{{SUCCESS_DESCRIPTION}}',
  type: {{RESPONSE_DTO_CLASS}},
})
async {{METHOD_NAME}}(
  @Param('{{PARAM_NAME}}') {{PARAM_VAR}}: string,
  @Body() dto: {{REQUEST_DTO_CLASS}},
): Promise<{{RESPONSE_DTO_CLASS}}> {
  const result = await this.{{SERVICE_VAR}}.{{SERVICE_METHOD}}({{PARAM_VAR}}, dto);
  return this.toResponseDto(result);
}
```

---

### Step 5: Apply Guards (if authentication/authorization needed)

**Import guards:**
```typescript
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
```

**Apply to endpoint:**
```typescript
@Post(':id/publish')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'editor')
@ApiBearerAuth()
@ApiOperation({ summary: 'Publish a post (admin/editor only)' })
async publish(
  @Param('id') id: string,
  @Body() dto: PublishPostDto,
): Promise<PublishPostResponseDto> {
  // ... implementation
}
```

**Or apply to entire controller:**
```typescript
@Controller('posts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PostsController {
  // All endpoints now require authentication
}
```

---

### Step 6: Apply Interceptors (if transformation/logging needed)

**Import interceptor:**
```typescript
import { UseInterceptors } from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';
```

**Apply caching:**
```typescript
@Get(':id/preview')
@UseInterceptors(CacheInterceptor)
@CacheTTL(60) // Cache for 60 seconds
async getPreview(@Param('id') id: string): Promise<PostPreviewResponseDto> {
  // ... implementation
}
```

---

### Step 7: Add Response Mapper (if needed)

**If response needs custom mapping:**

```typescript
private to{{RESPONSE_NAME}}Dto({{SOURCE_VAR}}: {{SOURCE_TYPE}}): {{RESPONSE_DTO_CLASS}} {
  return {
    {{FIELD_NAME}}: {{SOURCE_VAR}}.{{SOURCE_FIELD}},
    message: '{{SUCCESS_MESSAGE}}',
  };
}
```

**Example:**
```typescript
private toPublishResponseDto(post: Post): PublishPostResponseDto {
  return {
    postId: post.id,
    publishedAt: post.publishedAt,
    message: 'Post published successfully',
  };
}
```

---

## Common Endpoint Patterns

### Search/Filter Endpoint

```typescript
// DTO
export class SearchPostsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  query?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  published?: boolean;
}

// Service
async search(dto: SearchPostsDto): Promise<Post[]> {
  return this.prisma.post.findMany({
    where: {
      ...(dto.query && {
        OR: [
          { title: { contains: dto.query, mode: 'insensitive' } },
          { content: { contains: dto.query, mode: 'insensitive' } },
        ],
      }),
      ...(dto.published !== undefined && { published: dto.published }),
    },
  });
}

// Controller
@Get('search')
@ApiOperation({ summary: 'Search posts' })
async search(@Query() dto: SearchPostsDto): Promise<PostResponseDto[]> {
  const posts = await this.postsService.search(dto);
  return posts.map(post => this.toResponseDto(post));
}
```

### Bulk Operation Endpoint

```typescript
// DTO
export class BulkDeletePostsDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsUUID('4', { each: true })
  ids: string[];
}

// Service
async bulkDelete(ids: string[]): Promise<number> {
  const result = await this.prisma.post.deleteMany({
    where: { id: { in: ids } },
  });
  return result.count;
}

// Controller
@Delete('bulk')
@HttpCode(HttpStatus.OK)
@ApiOperation({ summary: 'Delete multiple posts' })
async bulkDelete(@Body() dto: BulkDeletePostsDto): Promise<{ deleted: number }> {
  const count = await this.postsService.bulkDelete(dto.ids);
  return { deleted: count };
}
```

### Pagination Endpoint

```typescript
// DTO
export class PaginationDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number = 10;
}

// Service
async findAllPaginated(dto: PaginationDto) {
  const { page = 1, limit = 10 } = dto;
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    this.prisma.post.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    this.prisma.post.count(),
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Controller
@Get()
@ApiOperation({ summary: 'Get all posts with pagination' })
async findAll(@Query() pagination: PaginationDto) {
  const result = await this.postsService.findAllPaginated(pagination);
  return {
    data: result.data.map(post => this.toResponseDto(post)),
    meta: result.meta,
  };
}
```

---

## Checklist

- [ ] Request DTO created with class-validator decorators (if request body needed)
- [ ] Response DTO created (if custom response needed)
- [ ] DTOs exported from barrel index (`dto/index.ts`)
- [ ] Service method implemented with proper error handling
- [ ] Service method has typed parameters and return type
- [ ] Service method has JSDoc comment
- [ ] Controller endpoint added with correct HTTP verb decorator
- [ ] Route path follows RESTful conventions
- [ ] HTTP status code set explicitly with `@HttpCode` (if non-default)
- [ ] API documentation decorators added (`@ApiOperation`, `@ApiResponse`)
- [ ] Request validation applied (`@Body`, `@Param`, `@Query` with DTO types)
- [ ] Guards applied if authentication/authorization required
- [ ] Interceptors applied if transformation/logging needed
- [ ] Service method called from controller (no business logic in controller)
- [ ] Response DTO mapping applied (Prisma models not exposed directly)
- [ ] Unit test added for service method
- [ ] Unit test added for controller endpoint
- [ ] No `any` types used
- [ ] All promises awaited
- [ ] TypeScript compiles without errors
- [ ] Endpoint tested manually with curl/Postman
- [ ] Swagger documentation visible at `/api`

---

**Skill Version:** 1.0
**Last Updated:** 2026-04-05
