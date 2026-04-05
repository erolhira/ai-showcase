# Prompt: Implement Feature End-to-End

## System Context
You are implementing a new feature in a NestJS monolith application following enterprise-grade architecture standards. This project uses:
- **NestJS** (latest stable)
- **Prisma** as ORM
- **TypeScript** in strict mode
- **class-validator** and **class-transformer** for DTOs
- **Jest** for testing
- **Conventional Commits** for commit messages

---

## Instructions

Follow these steps **in order** to implement a complete feature from database to API endpoint:

### Step 1: Identify or Create NestJS Module

**First, determine if a module already exists for this feature domain.**

Run this command to search for existing modules:
```bash
find src/ -name "*.module.ts" | grep -i {{DOMAIN_NAME}}
```

**Decision:**
- If a relevant module exists → **Extend** that module
- If no relevant module exists → **Create** a new module

**If creating a new module:**
Create folder structure:
```
src/{{MODULE_NAME}}/
├── {{MODULE_NAME}}.module.ts
├── {{MODULE_NAME}}.controller.ts
├── {{MODULE_NAME}}.service.ts
├── {{MODULE_NAME}}.controller.spec.ts
├── {{MODULE_NAME}}.service.spec.ts
├── dto/
│   ├── index.ts
└── index.ts
```

---

### Step 2: Define Prisma Schema Model

**Update `prisma/schema.prisma` with the new model or update an existing model.**

**Requirements:**
- Use proper Prisma field types (`String`, `Int`, `DateTime`, `Boolean`, etc.)
- Add `@id`, `@default()`, `@unique`, `@map()` decorators as needed
- Define relationships using `@relation` if applicable
- Add `createdAt` and `updatedAt` timestamps

**Template:**
```prisma
model {{MODEL_NAME}} {
  id        String   @id @default(uuid())
  {{FIELD_NAME}}  {{FIELD_TYPE}}
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations (if applicable)
  {{RELATION_NAME}} {{RELATED_MODEL}}? @relation(fields: [{{RELATION_FIELD_ID}}], references: [id])
  {{RELATION_FIELD_ID}} String?

  @@map("{{TABLE_NAME}}")
}
```

**After updating schema:**
```bash
npx prisma migrate dev --name add-{{MODEL_NAME}}
# OR for rapid development without migrations:
npx prisma db push
```

---

### Step 3: Create Request DTOs

**Create DTOs in `src/{{MODULE_NAME}}/dto/` folder.**

Every DTO **must**:
- Be a class (not an interface)
- Use `class-validator` decorators on **every field**
- Use `@ApiProperty()` decorator for Swagger documentation
- Follow naming: `<Action><Resource>Dto`

**Create DTO Template:**
```typescript
// src/{{MODULE_NAME}}/dto/create-{{RESOURCE_NAME}}.dto.ts
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  MinLength,
  MaxLength,
  IsInt,
  Min,
  Max,
  IsBoolean,
  IsEnum,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class Create{{RESOURCE_CLASS_NAME}}Dto {
  @ApiProperty({
    description: '{{FIELD_DESCRIPTION}}',
    example: '{{EXAMPLE_VALUE}}',
    minLength: {{MIN_LENGTH}},
    maxLength: {{MAX_LENGTH}},
  })
  @IsString()
  @IsNotEmpty()
  @MinLength({{MIN_LENGTH}})
  @MaxLength({{MAX_LENGTH}})
  {{FIELD_NAME}}: string;

  @ApiPropertyOptional({
    description: '{{OPTIONAL_FIELD_DESCRIPTION}}',
    example: '{{EXAMPLE_VALUE}}',
  })
  @IsOptional()
  @IsString()
  {{OPTIONAL_FIELD_NAME}}?: string;
}
```

**Update DTO Template:**
```typescript
// src/{{MODULE_NAME}}/dto/update-{{RESOURCE_NAME}}.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { Create{{RESOURCE_CLASS_NAME}}Dto } from './create-{{RESOURCE_NAME}}.dto';

export class Update{{RESOURCE_CLASS_NAME}}Dto extends PartialType(Create{{RESOURCE_CLASS_NAME}}Dto) {}
```

---

### Step 4: Create Response DTO

**Create response DTO that maps Prisma model to API response.**

**Response DTO Template:**
```typescript
// src/{{MODULE_NAME}}/dto/{{RESOURCE_NAME}}-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class {{RESOURCE_CLASS_NAME}}ResponseDto {
  @ApiProperty({ description: 'Unique identifier' })
  id: string;

  @ApiProperty({ description: '{{FIELD_DESCRIPTION}}' })
  {{FIELD_NAME}}: {{FIELD_TYPE}};

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}
```

**Export all DTOs from barrel:**
```typescript
// src/{{MODULE_NAME}}/dto/index.ts
export * from './create-{{RESOURCE_NAME}}.dto';
export * from './update-{{RESOURCE_NAME}}.dto';
export * from './{{RESOURCE_NAME}}-response.dto';
```

---

### Step 5: Implement Service Method

**Create or update service in `src/{{MODULE_NAME}}/{{MODULE_NAME}}.service.ts`.**

**Service must:**
- Inject `PrismaService` via constructor
- Implement business logic
- Handle errors properly (throw HTTP exceptions)
- Return Prisma models (controller will map to DTOs)

**Service Template:**
```typescript
// src/{{MODULE_NAME}}/{{MODULE_NAME}}.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Create{{RESOURCE_CLASS_NAME}}Dto, Update{{RESOURCE_CLASS_NAME}}Dto } from './dto';
import { {{MODEL_NAME}} } from '@prisma/client';

@Injectable()
export class {{SERVICE_CLASS_NAME}} {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Find all {{RESOURCE_PLURAL}}
   */
  async findAll(): Promise<{{MODEL_NAME}}[]> {
    return this.prisma.{{MODEL_LOWERCASE}}.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Find {{RESOURCE_NAME}} by ID
   * @throws {NotFoundException} When {{RESOURCE_NAME}} not found
   */
  async findById(id: string): Promise<{{MODEL_NAME}}> {
    const {{RESOURCE_VAR}} = await this.prisma.{{MODEL_LOWERCASE}}.findUnique({
      where: { id },
    });

    if (!{{RESOURCE_VAR}}) {
      throw new NotFoundException(`{{RESOURCE_CLASS_NAME}} with ID ${id} not found`);
    }

    return {{RESOURCE_VAR}};
  }

  /**
   * Create new {{RESOURCE_NAME}}
   * @throws {BadRequestException} When validation fails
   */
  async create(dto: Create{{RESOURCE_CLASS_NAME}}Dto): Promise<{{MODEL_NAME}}> {
    try {
      return await this.prisma.{{MODEL_LOWERCASE}}.create({
        data: dto,
      });
    } catch (error) {
      throw new BadRequestException('Failed to create {{RESOURCE_NAME}}');
    }
  }

  /**
   * Update existing {{RESOURCE_NAME}}
   * @throws {NotFoundException} When {{RESOURCE_NAME}} not found
   */
  async update(id: string, dto: Update{{RESOURCE_CLASS_NAME}}Dto): Promise<{{MODEL_NAME}}> {
    await this.findById(id); // Throws NotFoundException if not found

    return this.prisma.{{MODEL_LOWERCASE}}.update({
      where: { id },
      data: dto,
    });
  }

  /**
   * Delete {{RESOURCE_NAME}}
   * @throws {NotFoundException} When {{RESOURCE_NAME}} not found
   */
  async delete(id: string): Promise<void> {
    await this.findById(id); // Throws NotFoundException if not found

    await this.prisma.{{MODEL_LOWERCASE}}.delete({
      where: { id },
    });
  }
}
```

---

### Step 6: Implement Controller Endpoint

**Create or update controller in `src/{{MODULE_NAME}}/{{MODULE_NAME}}.controller.ts`.**

**Controller must:**
- Handle only HTTP concerns (no business logic)
- Use proper HTTP verb decorators
- Validate input with DTOs
- Map Prisma models to response DTOs
- Apply guards if authentication/authorization needed
- Include Swagger/OpenAPI documentation

**Controller Template:**
```typescript
// src/{{MODULE_NAME}}/{{MODULE_NAME}}.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { {{SERVICE_CLASS_NAME}} } from './{{MODULE_NAME}}.service';
import {
  Create{{RESOURCE_CLASS_NAME}}Dto,
  Update{{RESOURCE_CLASS_NAME}}Dto,
  {{RESOURCE_CLASS_NAME}}ResponseDto,
} from './dto';

@ApiTags('{{API_TAG}}')
@Controller('{{ROUTE_PATH}}')
export class {{CONTROLLER_CLASS_NAME}} {
  constructor(private readonly {{SERVICE_VAR_NAME}}: {{SERVICE_CLASS_NAME}}) {}

  @Get()
  @ApiOperation({ summary: 'Get all {{RESOURCE_PLURAL}}' })
  @ApiResponse({
    status: 200,
    description: 'List of {{RESOURCE_PLURAL}}',
    type: [{{RESOURCE_CLASS_NAME}}ResponseDto],
  })
  async findAll(): Promise<{{RESOURCE_CLASS_NAME}}ResponseDto[]> {
    const {{RESOURCES_VAR}} = await this.{{SERVICE_VAR_NAME}}.findAll();
    return {{RESOURCES_VAR}}.map({{RESOURCE_VAR}} => this.toResponseDto({{RESOURCE_VAR}}));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get {{RESOURCE_NAME}} by ID' })
  @ApiResponse({
    status: 200,
    description: 'The {{RESOURCE_NAME}}',
    type: {{RESOURCE_CLASS_NAME}}ResponseDto,
  })
  @ApiResponse({ status: 404, description: '{{RESOURCE_CLASS_NAME}} not found' })
  async findOne(@Param('id') id: string): Promise<{{RESOURCE_CLASS_NAME}}ResponseDto> {
    const {{RESOURCE_VAR}} = await this.{{SERVICE_VAR_NAME}}.findById(id);
    return this.toResponseDto({{RESOURCE_VAR}});
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new {{RESOURCE_NAME}}' })
  @ApiResponse({
    status: 201,
    description: 'The {{RESOURCE_NAME}} has been created',
    type: {{RESOURCE_CLASS_NAME}}ResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  async create(
    @Body() dto: Create{{RESOURCE_CLASS_NAME}}Dto,
  ): Promise<{{RESOURCE_CLASS_NAME}}ResponseDto> {
    const {{RESOURCE_VAR}} = await this.{{SERVICE_VAR_NAME}}.create(dto);
    return this.toResponseDto({{RESOURCE_VAR}});
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update {{RESOURCE_NAME}}' })
  @ApiResponse({
    status: 200,
    description: 'The {{RESOURCE_NAME}} has been updated',
    type: {{RESOURCE_CLASS_NAME}}ResponseDto,
  })
  @ApiResponse({ status: 404, description: '{{RESOURCE_CLASS_NAME}} not found' })
  async update(
    @Param('id') id: string,
    @Body() dto: Update{{RESOURCE_CLASS_NAME}}Dto,
  ): Promise<{{RESOURCE_CLASS_NAME}}ResponseDto> {
    const {{RESOURCE_VAR}} = await this.{{SERVICE_VAR_NAME}}.update(id, dto);
    return this.toResponseDto({{RESOURCE_VAR}});
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete {{RESOURCE_NAME}}' })
  @ApiResponse({ status: 204, description: 'The {{RESOURCE_NAME}} has been deleted' })
  @ApiResponse({ status: 404, description: '{{RESOURCE_CLASS_NAME}} not found' })
  async delete(@Param('id') id: string): Promise<void> {
    await this.{{SERVICE_VAR_NAME}}.delete(id);
  }

  /**
   * Map Prisma model to response DTO
   */
  private toResponseDto({{RESOURCE_VAR}}: {{MODEL_NAME}}): {{RESOURCE_CLASS_NAME}}ResponseDto {
    return {
      id: {{RESOURCE_VAR}}.id,
      {{FIELD_NAME}}: {{RESOURCE_VAR}}.{{FIELD_NAME}},
      createdAt: {{RESOURCE_VAR}}.createdAt,
      updatedAt: {{RESOURCE_VAR}}.updatedAt,
    };
  }
}
```

**If authentication is required:**
```typescript
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('{{ROUTE_PATH}}')
export class {{CONTROLLER_CLASS_NAME}} {
  // ... endpoints
}
```

---

### Step 7: Update Module Registration

**Register controller and service in module file.**

**Module Template:**
```typescript
// src/{{MODULE_NAME}}/{{MODULE_NAME}}.module.ts
import { Module } from '@nestjs/common';
import { {{CONTROLLER_CLASS_NAME}} } from './{{MODULE_NAME}}.controller';
import { {{SERVICE_CLASS_NAME}} } from './{{MODULE_NAME}}.service';

@Module({
  controllers: [{{CONTROLLER_CLASS_NAME}}],
  providers: [{{SERVICE_CLASS_NAME}}],
  exports: [{{SERVICE_CLASS_NAME}}], // Export if other modules need it
})
export class {{MODULE_CLASS_NAME}} {}
```

**Register module in AppModule:**
```typescript
// src/app.module.ts
import { {{MODULE_CLASS_NAME}} } from './{{MODULE_NAME}}/{{MODULE_NAME}}.module';

@Module({
  imports: [
    // ... other imports
    {{MODULE_CLASS_NAME}},
  ],
})
export class AppModule {}
```

---

### Step 8: Follow All Implementation Standards

**Before considering the task complete, verify compliance with:**

✅ `instructions/implementation-standards.md`:
- Controllers have zero business logic
- All business logic is in services
- PrismaService only injected in services
- DTOs use class-validator decorators
- Prisma models never returned directly
- No circular dependencies
- Proper naming conventions (kebab-case files, PascalCase classes, camelCase variables)
- HTTP exceptions used (no plain Error)
- No `any` types
- All promises awaited
- Dependencies marked `readonly`

---

## Output Format

Produce each file as a **separate fenced code block** with its path as a comment header.

**Example:**

````markdown
```typescript
// prisma/schema.prisma
model Post {
  id        String   @id @default(uuid())
  title     String
  content   String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("posts")
}
```

```typescript
// src/posts/dto/create-post.dto.ts
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty({ description: 'Post title', example: 'My First Post' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(200)
  title: string;

  @ApiProperty({ description: 'Post content', example: 'This is the content...' })
  @IsString()
  @IsNotEmpty()
  content: string;
}
```

```typescript
// src/posts/dto/update-post.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreatePostDto } from './create-post.dto';

export class UpdatePostDto extends PartialType(CreatePostDto) {}
```

```typescript
// src/posts/dto/post-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class PostResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  content: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
```

```typescript
// src/posts/dto/index.ts
export * from './create-post.dto';
export * from './update-post.dto';
export * from './post-response.dto';
```

```typescript
// src/posts/posts.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto, UpdatePostDto } from './dto';
import { Post } from '@prisma/client';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Post[]> {
    return this.prisma.post.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string): Promise<Post> {
    const post = await this.prisma.post.findUnique({ where: { id } });
    if (!post) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }
    return post;
  }

  async create(dto: CreatePostDto): Promise<Post> {
    return this.prisma.post.create({ data: dto });
  }

  async update(id: string, dto: UpdatePostDto): Promise<Post> {
    await this.findById(id);
    return this.prisma.post.update({ where: { id }, data: dto });
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.prisma.post.delete({ where: { id } });
  }
}
```

```typescript
// src/posts/posts.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { CreatePostDto, UpdatePostDto, PostResponseDto } from './dto';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all posts' })
  @ApiResponse({ status: 200, type: [PostResponseDto] })
  async findAll(): Promise<PostResponseDto[]> {
    const posts = await this.postsService.findAll();
    return posts.map(post => this.toResponseDto(post));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get post by ID' })
  @ApiResponse({ status: 200, type: PostResponseDto })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async findOne(@Param('id') id: string): Promise<PostResponseDto> {
    const post = await this.postsService.findById(id);
    return this.toResponseDto(post);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new post' })
  @ApiResponse({ status: 201, type: PostResponseDto })
  async create(@Body() dto: CreatePostDto): Promise<PostResponseDto> {
    const post = await this.postsService.create(dto);
    return this.toResponseDto(post);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update post' })
  @ApiResponse({ status: 200, type: PostResponseDto })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
  ): Promise<PostResponseDto> {
    const post = await this.postsService.update(id, dto);
    return this.toResponseDto(post);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete post' })
  @ApiResponse({ status: 204 })
  async delete(@Param('id') id: string): Promise<void> {
    await this.postsService.delete(id);
  }

  private toResponseDto(post: Post): PostResponseDto {
    return {
      id: post.id,
      title: post.title,
      content: post.content,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  }
}
```

```typescript
// src/posts/posts.module.ts
import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

@Module({
  controllers: [PostsController],
  providers: [PostsService],
  exports: [PostsService],
})
export class PostsModule {}
```
````

---

**Prompt Version:** 1.0
**Last Updated:** 2026-04-05
**ORM:** Prisma
