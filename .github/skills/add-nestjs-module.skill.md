# Skill: Add NestJS Module

## Purpose
Scaffold a complete NestJS domain module from scratch with all required files, proper structure, Prisma integration, and registration in the application.

## When to Use
- Creating a new feature domain (e.g., notifications, payments, analytics, comments)
- Adding a new resource type to the API (e.g., products, orders, categories)
- Implementing a new bounded context in the monolith

## Prerequisites
- Project has Prisma set up (`prisma/schema.prisma` exists)
- `PrismaService` exists in `src/prisma/prisma.service.ts`
- `AppModule` exists in `src/app.module.ts`

---

## Step-by-Step Execution

### Step 1: Create Module Folder Structure

**Create folders for the new module:**

```bash
mkdir -p src/{{MODULE_NAME}}
mkdir -p src/{{MODULE_NAME}}/dto
```

**Folder structure will be:**
```
src/{{MODULE_NAME}}/
├── {{MODULE_NAME}}.module.ts
├── {{MODULE_NAME}}.controller.ts
├── {{MODULE_NAME}}.service.ts
├── {{MODULE_NAME}}.controller.spec.ts
├── {{MODULE_NAME}}.service.spec.ts
├── dto/
│   ├── create-{{RESOURCE_NAME}}.dto.ts
│   ├── update-{{RESOURCE_NAME}}.dto.ts
│   ├── {{RESOURCE_NAME}}-response.dto.ts
│   └── index.ts
└── index.ts
```

---

### Step 2: Update Prisma Schema

**Add new model to `prisma/schema.prisma`:**

```prisma
model {{MODEL_NAME}} {
  id        String   @id @default(uuid())
  {{FIELD_NAME}}  {{FIELD_TYPE}}

  // Common timestamps
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations (if applicable)
  {{RELATION_NAME}}   {{RELATED_MODEL}}? @relation(fields: [{{RELATION_FIELD_ID}}], references: [id])
  {{RELATION_FIELD_ID}} String?

  @@map("{{TABLE_NAME}}")
}
```

**Example:**
```prisma
model Post {
  id        String   @id @default(uuid())
  title     String
  content   String
  published Boolean  @default(false)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  author   User   @relation(fields: [authorId], references: [id])
  authorId String

  @@map("posts")
}
```

**Generate migration:**
```bash
npx prisma migrate dev --name add_{{MODEL_NAME_LOWERCASE}}
```

---

### Step 3: Create DTOs

#### Create Request DTO

**File:** `src/{{MODULE_NAME}}/dto/create-{{RESOURCE_NAME}}.dto.ts`

```typescript
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsUUID,
  MinLength,
  MaxLength,
  Min,
  Max,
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

**Example:**
```typescript
// src/posts/dto/create-post.dto.ts
import { IsString, IsNotEmpty, MinLength, MaxLength, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty({
    description: 'Post title',
    example: 'My First Blog Post',
    minLength: 3,
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(200)
  title: string;

  @ApiProperty({
    description: 'Post content',
    example: 'This is the content of my blog post...',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({
    description: 'Whether the post is published',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  published?: boolean;
}
```

#### Create Update DTO

**File:** `src/{{MODULE_NAME}}/dto/update-{{RESOURCE_NAME}}.dto.ts`

```typescript
import { PartialType } from '@nestjs/mapped-types';
import { Create{{RESOURCE_CLASS_NAME}}Dto } from './create-{{RESOURCE_NAME}}.dto';

export class Update{{RESOURCE_CLASS_NAME}}Dto extends PartialType(Create{{RESOURCE_CLASS_NAME}}Dto) {}
```

**Example:**
```typescript
// src/posts/dto/update-post.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreatePostDto } from './create-post.dto';

export class UpdatePostDto extends PartialType(CreatePostDto) {}
```

#### Create Response DTO

**File:** `src/{{MODULE_NAME}}/dto/{{RESOURCE_NAME}}-response.dto.ts`

```typescript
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

**Example:**
```typescript
// src/posts/dto/post-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class PostResponseDto {
  @ApiProperty({ description: 'Unique identifier' })
  id: string;

  @ApiProperty({ description: 'Post title' })
  title: string;

  @ApiProperty({ description: 'Post content' })
  content: string;

  @ApiProperty({ description: 'Publication status' })
  published: boolean;

  @ApiProperty({ description: 'Author ID' })
  authorId: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}
```

#### Create DTO Barrel Export

**File:** `src/{{MODULE_NAME}}/dto/index.ts`

```typescript
export * from './create-{{RESOURCE_NAME}}.dto';
export * from './update-{{RESOURCE_NAME}}.dto';
export * from './{{RESOURCE_NAME}}-response.dto';
```

---

### Step 4: Create Service

**File:** `src/{{MODULE_NAME}}/{{MODULE_NAME}}.service.ts`

```typescript
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Create{{RESOURCE_CLASS_NAME}}Dto, Update{{RESOURCE_CLASS_NAME}}Dto } from './dto';
import { {{MODEL_NAME}} } from '@prisma/client';

@Injectable()
export class {{SERVICE_CLASS_NAME}} {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Retrieve all {{RESOURCE_PLURAL}}
   * @returns Array of {{RESOURCE_PLURAL}}
   */
  async findAll(): Promise<{{MODEL_NAME}}[]> {
    return this.prisma.{{MODEL_LOWERCASE}}.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Retrieve {{RESOURCE_NAME}} by ID
   * @param id - {{RESOURCE_NAME}} ID
   * @returns {{RESOURCE_NAME}} entity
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
   * @param dto - Creation data
   * @returns Created {{RESOURCE_NAME}}
   * @throws {BadRequestException} When creation fails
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
   * @param id - {{RESOURCE_NAME}} ID
   * @param dto - Update data
   * @returns Updated {{RESOURCE_NAME}}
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
   * @param id - {{RESOURCE_NAME}} ID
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

**Example:**
```typescript
// src/posts/posts.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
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
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    return post;
  }

  async create(dto: CreatePostDto): Promise<Post> {
    try {
      return await this.prisma.post.create({
        data: dto,
      });
    } catch (error) {
      throw new BadRequestException('Failed to create post');
    }
  }

  async update(id: string, dto: UpdatePostDto): Promise<Post> {
    await this.findById(id);

    return this.prisma.post.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);

    await this.prisma.post.delete({
      where: { id },
    });
  }
}
```

---

### Step 5: Create Controller

**File:** `src/{{MODULE_NAME}}/{{MODULE_NAME}}.controller.ts`

```typescript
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
import { {{SERVICE_CLASS_NAME}} } from './{{MODULE_NAME}}.service';
import {
  Create{{RESOURCE_CLASS_NAME}}Dto,
  Update{{RESOURCE_CLASS_NAME}}Dto,
  {{RESOURCE_CLASS_NAME}}ResponseDto,
} from './dto';
import { {{MODEL_NAME}} } from '@prisma/client';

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

**Example:** See shortened version in templates above for complete example.

---

### Step 6: Create Module File

**File:** `src/{{MODULE_NAME}}/{{MODULE_NAME}}.module.ts`

```typescript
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

**Example:**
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

---

### Step 7: Create Module Barrel Index

**File:** `src/{{MODULE_NAME}}/index.ts`

```typescript
export * from './{{MODULE_NAME}}.module';
export * from './{{MODULE_NAME}}.service';
export * from './{{MODULE_NAME}}.controller';
export * from './dto';
```

---

### Step 8: Register in AppModule

**Update:** `src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { {{MODULE_CLASS_NAME}} } from './{{MODULE_NAME}}';
// ... other imports

@Module({
  imports: [
    // ... other modules
    {{MODULE_CLASS_NAME}},
  ],
})
export class AppModule {}
```

**Example:**
```typescript
// src/app.module.ts
import { Module } from '@nestjs/common';
import { PostsModule } from './posts';
import { UsersModule } from './users';
import { AuthModule } from './auth';

@Module({
  imports: [
    PostsModule,
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}
```

---

### Step 9: Run Migration

**Apply Prisma migration:**

```bash
npx prisma migrate dev --name add_{{MODEL_NAME_LOWERCASE}}
```

**Verify migration:**

```bash
npx prisma studio
# Open browser and verify table exists
```

---

## Checklist

Use this checklist to verify module creation:

- [ ] Module folder created: `src/{{MODULE_NAME}}/`
- [ ] DTO folder created: `src/{{MODULE_NAME}}/dto/`
- [ ] Prisma model added to `schema.prisma`
- [ ] Migration generated and applied
- [ ] Create DTO created with class-validator decorators
- [ ] Update DTO created (extends PartialType)
- [ ] Response DTO created
- [ ] DTO barrel index created (`dto/index.ts`)
- [ ] Service file created with PrismaService injection
- [ ] Service implements CRUD methods (findAll, findById, create, update, delete)
- [ ] Service has proper error handling (throws HTTP exceptions)
- [ ] Controller file created
- [ ] Controller methods delegate to service (no business logic)
- [ ] Controller has API documentation decorators
- [ ] Controller maps Prisma models to response DTOs
- [ ] Module file created with proper imports/providers/controllers/exports
- [ ] Module barrel index created (`index.ts`)
- [ ] Module registered in AppModule imports array
- [ ] All files follow naming conventions (kebab-case files, PascalCase classes)
- [ ] No `any` types used
- [ ] All dependencies marked as `readonly`
- [ ] TypeScript compiles without errors
- [ ] Application starts without errors

---

## Testing the New Module

**Start the application:**

```bash
npm run start:dev
```

**Test endpoints with curl:**

```bash
# Create
curl -X POST http://localhost:3000/{{ROUTE_PATH}} \
  -H "Content-Type: application/json" \
  -d '{"{{FIELD_NAME}}": "{{VALUE}}"}'

# Get all
curl http://localhost:3000/{{ROUTE_PATH}}

# Get by ID
curl http://localhost:3000/{{ROUTE_PATH}}/{{ID}}

# Update
curl -X PUT http://localhost:3000/{{ROUTE_PATH}}/{{ID}} \
  -H "Content-Type: application/json" \
  -d '{"{{FIELD_NAME}}": "{{NEW_VALUE}}"}'

# Delete
curl -X DELETE http://localhost:3000/{{ROUTE_PATH}}/{{ID}}
```

**View Swagger documentation:**

```
http://localhost:3000/api
```

---

**Skill Version:** 1.0
**Last Updated:** 2026-04-05
