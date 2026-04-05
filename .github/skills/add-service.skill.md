# Skill: Add Service Method

## Purpose
Add a new business logic method to an existing NestJS service with proper typing, error handling, and database interaction patterns using Prisma.

## When to Use
- Implementing new business logic for a feature
- Adding a helper method to encapsulate complex operations
- Creating reusable logic that multiple endpoints need

## Prerequisites
- Service file exists
- PrismaService is injected in the service

---

## Step-by-Step Execution

### Step 1: Define Method Signature

**Add method with proper types and JSDoc:**

```typescript
/**
 * {{METHOD_DESCRIPTION}}
 *
 * @param {{PARAM_NAME}} - {{PARAM_DESCRIPTION}}
 * @param {{SECOND_PARAM}} - {{SECOND_PARAM_DESCRIPTION}}
 * @returns {{RETURN_DESCRIPTION}}
 * @throws {NotFoundException} When {{NOT_FOUND_CONDITION}}
 * @throws {BadRequestException} When {{VALIDATION_CONDITION}}
 */
async {{METHOD_NAME}}(
  {{PARAM_NAME}}: {{PARAM_TYPE}},
  {{SECOND_PARAM}}?: {{SECOND_PARAM_TYPE}},
): Promise<{{RETURN_TYPE}}> {
  // Implementation
}
```

**Example:**
```typescript
/**
 * Find posts by author with optional filtering
 *
 * @param authorId - Author's user ID
 * @param published - Optional filter by publication status
 * @returns Array of posts by author
 * @throws {NotFoundException} When author not found
 */
async findByAuthor(authorId: string, published?: boolean): Promise<Post[]> {
  // Implementation
}
```

---

### Step 2: Implement Validation Logic

**Validate input and business rules:**

```typescript
async {{METHOD_NAME}}({{PARAM_NAME}}: {{PARAM_TYPE}}): Promise<{{RETURN_TYPE}}> {
  // Input validation
  if (!{{PARAM_NAME}}) {
    throw new BadRequestException('{{PARAM_NAME}} is required');
  }

  // Business rule validation
  if ({{BUSINESS_RULE_VIOLATION}}) {
    throw new BadRequestException('{{BUSINESS_RULE_ERROR_MESSAGE}}');
  }

  // Continue...
}
```

**Example:**
```typescript
async transferOwnership(postId: string, newOwnerId: string): Promise<Post> {
  if (!postId || !newOwnerId) {
    throw new BadRequestException('Post ID and new owner ID are required');
  }

  const post = await this.findById(postId);
  const newOwner = await this.prisma.user.findUnique({ where: { id: newOwnerId } });

  if (!newOwner) {
    throw new NotFoundException(`User with ID ${newOwnerId} not found`);
  }

  if (post.authorId === newOwnerId) {
    throw new BadRequestException('Post is already owned by this user');
  }

  // Continue with transfer...
}
```

---

### Step 3: Implement Database Interaction

#### Finding Records

```typescript
async {{METHOD_NAME}}({{PARAM_NAME}}: {{PARAM_TYPE}}): Promise<{{RETURN_TYPE}}> {
  const {{ENTITY_VAR}} = await this.prisma.{{MODEL_LOWERCASE}}.findUnique({
    where: { {{FIELD_NAME}}: {{PARAM_NAME}} },
    include: { {{RELATION_NAME}}: true }, // Include related data if needed
  });

  if (!{{ENTITY_VAR}}) {
    throw new NotFoundException(`{{RESOURCE_NAME}} with {{PARAM_NAME}} ${{{PARAM_NAME}}} not found`);
  }

  return {{ENTITY_VAR}};
}
```

**Example:**
```typescript
async findByAuthor(authorId: string, published?: boolean): Promise<Post[]> {
  return this.prisma.post.findMany({
    where: {
      authorId,
      ...(published !== undefined && { published }),
    },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}
```

#### Creating Records

```typescript
async {{METHOD_NAME}}(dto: {{DTO_CLASS_NAME}}): Promise<{{RETURN_TYPE}}> {
  // Check for duplicates
  const existing = await this.prisma.{{MODEL_LOWERCASE}}.findUnique({
    where: { {{UNIQUE_FIELD}}: dto.{{UNIQUE_FIELD}} },
  });

  if (existing) {
    throw new ConflictException(`{{RESOURCE_NAME}} with {{UNIQUE_FIELD}} ${dto.{{UNIQUE_FIELD}}} already exists`);
  }

  return await this.prisma.{{MODEL_LOWERCASE}}.create({
    data: dto,
  });
}
```

#### Updating Records

```typescript
async {{METHOD_NAME}}({{ID_PARAM}}: string, dto: {{DTO_CLASS_NAME}}): Promise<{{RETURN_TYPE}}> {
  const {{ENTITY_VAR}} = await this.findById({{ID_PARAM}});

  if ({{CANNOT_UPDATE_CONDITION}}) {
    throw new BadRequestException('Cannot update: {{REASON}}');
  }

  return await this.prisma.{{MODEL_LOWERCASE}}.update({
    where: { id: {{ID_PARAM}} },
    data: dto,
  });
}
```

#### Complex Queries with QueryBuilder

```typescript
async {{METHOD_NAME}}(filters: {{FILTER_TYPE}}): Promise<{{RETURN_TYPE}}[]> {
  return this.prisma.{{MODEL_LOWERCASE}}.findMany({
    where: {
      // Dynamic filters
      ...(filters.{{FIELD}} && {
        {{FIELD}}: { contains: filters.{{FIELD}}, mode: 'insensitive' },
      }),
      ...(filters.{{BOOLEAN_FIELD}} !== undefined && {
        {{BOOLEAN_FIELD}}: filters.{{BOOLEAN_FIELD}},
      }),
      // Date range
      ...(filters.startDate && {
        createdAt: { gte: filters.startDate },
      }),
      ...(filters.endDate && {
        createdAt: { lte: filters.endDate },
      }),
    },
    orderBy: filters.sortBy
      ? { [filters.sortBy]: filters.sortOrder || 'asc' }
      : { createdAt: 'desc' },
    ...(filters.page && filters.limit && {
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
  });
}
```

---

### Step 4: Add Error Handling

**Wrap database operations in try-catch:**

```typescript
async {{METHOD_NAME}}({{PARAM_NAME}}: {{PARAM_TYPE}}): Promise<{{RETURN_TYPE}}> {
  try {
    const result = await this.prisma.{{MODEL_LOWERCASE}}.{{OPERATION}}({{PARAM_NAME}});
    return result;
  } catch (error) {
    // Re-throw known exceptions
    if (error instanceof NotFoundException || error instanceof BadRequestException) {
      throw error;
    }

    // Handle Prisma errors
    if (error.code === 'P2002') {
      throw new ConflictException('Unique constraint violation');
    }

    // Log unexpected errors
    console.error(`Failed to {{METHOD_NAME}}:`, error);
    throw new InternalServerErrorException('An error occurred while {{OPERATION_DESCRIPTION}}');
  }
}
```

---

### Step 5: Use Transactions (if atomicity required)

**For operations that require multiple database changes:**

```typescript
async {{METHOD_NAME}}({{PARAM_NAME}}: {{PARAM_TYPE}}): Promise<{{RETURN_TYPE}}> {
  return await this.prisma.$transaction(async (tx) => {
    // Operation 1
    const {{RESULT_1}} = await tx.{{MODEL_1}}.update({
      where: { id: {{PARAM_NAME}} },
      data: {{DATA_1}},
    });

    // Operation 2
    const {{RESULT_2}} = await tx.{{MODEL_2}}.create({
      data: {
        {{FIELD}}: {{RESULT_1}}.id,
        {{OTHER_FIELD}}: {{VALUE}},
      },
    });

    // All operations succeed or all rollback
    return {{RESULT_1}};
  });
}
```

**Example:**
```typescript
async transferOwnership(postId: string, newOwnerId: string): Promise<Post> {
  return await this.prisma.$transaction(async (tx) => {
    // Update post ownership
    const post = await tx.post.update({
      where: { id: postId },
      data: { authorId: newOwnerId },
    });

    // Create audit log
    await tx.auditLog.create({
      data: {
        action: 'POST_OWNERSHIP_TRANSFER',
        entityId: postId,
        oldValue: post.authorId,
        newValue: newOwnerId,
      },
    });

    return post;
  });
}
```

---

### Step 6: Add Logging (optional but recommended)

**Import Logger:**
```typescript
import { Injectable, Logger } from '@nestjs/common';
```

**Add logger to service:**
```typescript
export class {{SERVICE_CLASS_NAME}} {
  private readonly logger = new Logger({{SERVICE_CLASS_NAME}}.name);

  async {{METHOD_NAME}}({{PARAM_NAME}}: {{PARAM_TYPE}}): Promise<{{RETURN_TYPE}}> {
    this.logger.log(`{{METHOD_NAME}} called with ${{{PARAM_NAME}}}`);

    try {
      const result = await this.{{OPERATION}}();
      this.logger.log(`{{METHOD_NAME}} completed successfully`);
      return result;
    } catch (error) {
      this.logger.error(`{{METHOD_NAME}} failed: ${error.message}`, error.stack);
      throw error;
    }
  }
}
```

---

## Common Service Method Patterns

### Soft Delete
```typescript
async softDelete(id: string): Promise<void> {
  await this.findById(id); // Verify exists
  await this.prisma.post.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}
```

### Restore Soft Deleted
```typescript
async restore(id: string): Promise<Post> {
  const post = await this.prisma.post.findUnique({
    where: { id },
  });

  if (!post) {
    throw new NotFoundException(`Post with ID ${id} not found`);
  }

  if (!post.deletedAt) {
    throw new BadRequestException('Post is not deleted');
  }

  return await this.prisma.post.update({
    where: { id },
    data: { deletedAt: null },
  });
}
```

### Count with Filters
```typescript
async count(filters?: { published?: boolean }): Promise<number> {
  return this.prisma.post.count({
    where: {
      ...(filters?.published !== undefined && { published: filters.published }),
    },
  });
}
```

### Exists Check
```typescript
async exists(id: string): Promise<boolean> {
  const count = await this.prisma.post.count({
    where: { id },
  });
  return count > 0;
}
```

### Batch Update
```typescript
async publishMany(ids: string[]): Promise<number> {
  const result = await this.prisma.post.updateMany({
    where: { id: { in: ids } },
    data: { published: true, publishedAt: new Date() },
  });
  return result.count;
}
```

---

## Checklist

- [ ] Method signature defined with typed parameters
- [ ] Return type explicitly declared (not `any`)
- [ ] JSDoc comment added describing purpose, params, returns, throws
- [ ] Input validation implemented
- [ ] Business rule validation implemented
- [ ] PrismaService used for database queries
- [ ] Appropriate HTTP exceptions thrown (NotFoundException, BadRequestException, etc.)
- [ ] Error handling added with try-catch for unexpected errors
- [ ] Logging added for important operations (optional)
- [ ] Transaction used if multiple operations need atomicity
- [ ] Method is async if it performs I/O operations
- [ ] All promises are awaited
- [ ] Method follows single responsibility principle
- [ ] No business logic leaked to controller
- [ ] Unit test added for this method (happy path)
- [ ] Unit test added for error paths
- [ ] No `any` types used
- [ ] TypeScript compiles without errors

---

**Skill Version:** 1.0
**Last Updated:** 2026-04-05
