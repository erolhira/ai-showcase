# Prompt: Add Unit Tests

## System Context
You are writing comprehensive unit tests for an existing NestJS service or controller using Jest. This project uses:
- **Jest** as test framework
- **Prisma** as ORM (must be mocked)
- **TypeScript** in strict mode
- **NestJS Testing** utilities (`@nestjs/testing`)

---

## Instructions

Follow these steps to generate complete, runnable unit tests:

### Step 1: Read Target File

**Analyze the target file and list all public methods that need testing.**

For services:
```bash
grep -n "async.*(" src/{{MODULE_NAME}}/{{FILE_NAME}}.service.ts
```

For controllers:
```bash
grep -n "async.*(" src/{{MODULE_NAME}}/{{FILE_NAME}}.controller.ts
```

**Output:** List of all public methods with their signatures.

---

### Step 2: Generate Test File Structure

**Create test file:** `{{FILE_NAME}}.spec.ts` in the same folder as the source file.

**Test file must include:**
1. All necessary imports
2. Mock factories for dependencies
3. `describe` block for the class
4. `beforeEach` setup with Test.createTestingModule
5. `afterEach` cleanup with jest.clearAllMocks()
6. Nested `describe` blocks for each method
7. Happy path tests
8. Error path tests

---

### Step 3: Create Mock Factories

**For PrismaService:**
```typescript
type MockPrismaService = {
  {{MODEL_NAME}}: {
    findMany: jest.Mock;
    findUnique: jest.Mock;
    findFirst: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
    count: jest.Mock;
  };
  // Add other models as needed
};

const createMockPrismaService = (): MockPrismaService => ({
  {{MODEL_NAME}}: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
});
```

**For other services:**
```typescript
type Mock{{SERVICE_NAME}} = {
  {{METHOD_NAME}}: jest.Mock;
  // Add all public methods
};

const createMock{{SERVICE_NAME}} = (): Mock{{SERVICE_NAME}} => ({
  {{METHOD_NAME}}: jest.fn(),
});
```

**For mock data (models/DTOs):**
```typescript
const createMock{{MODEL_NAME}} = (overrides?: Partial<{{MODEL_NAME}}>): {{MODEL_NAME}} => ({
  id: 'test-id',
  {{FIELD_NAME}}: '{{DEFAULT_VALUE}}',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
});
```

---

### Step 4: Set Up Test Module

**For Service Tests:**
```typescript
describe('{{SERVICE_CLASS_NAME}}', () => {
  let service: {{SERVICE_CLASS_NAME}};
  let prisma: MockPrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {{SERVICE_CLASS_NAME}},
        {
          provide: PrismaService,
          useValue: createMockPrismaService(),
        },
        // Add other mocked dependencies
        {
          provide: {{OTHER_SERVICE}},
          useValue: createMock{{OTHER_SERVICE}}(),
        },
      ],
    }).compile();

    service = module.get<{{SERVICE_CLASS_NAME}}>({{SERVICE_CLASS_NAME}});
    prisma = module.get(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // Tests go here
});
```

**For Controller Tests:**
```typescript
describe('{{CONTROLLER_CLASS_NAME}}', () => {
  let controller: {{CONTROLLER_CLASS_NAME}};
  let service: Mock{{SERVICE_NAME}};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [{{CONTROLLER_CLASS_NAME}}],
      providers: [
        {
          provide: {{SERVICE_CLASS_NAME}},
          useValue: createMock{{SERVICE_CLASS_NAME}}(),
        },
      ],
    }).compile();

    controller = module.get<{{CONTROLLER_CLASS_NAME}}>({{CONTROLLER_CLASS_NAME}});
    service = module.get({{SERVICE_CLASS_NAME}});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // Tests go here
});
```

---

### Step 5: Write Happy Path Tests

**For each public method, generate a happy path test.**

**Service Happy Path Template:**
```typescript
describe('{{METHOD_NAME}}', () => {
  describe('happy paths', () => {
    it('should return {{EXPECTED_RESULT}} when {{CONDITION}}', async () => {
      // Arrange
      const {{INPUT_VAR}} = '{{INPUT_VALUE}}';
      const mock{{MODEL}} = createMock{{MODEL_NAME}}({ {{FIELD}}: {{INPUT_VAR}} });
      prisma.{{MODEL_LOWERCASE}}.{{PRISMA_METHOD}}.mockResolvedValue(mock{{MODEL}});

      // Act
      const result = await service.{{METHOD_NAME}}({{INPUT_VAR}});

      // Assert
      expect(result).toEqual(mock{{MODEL}});
      expect(prisma.{{MODEL_LOWERCASE}}.{{PRISMA_METHOD}}).toHaveBeenCalledWith({
        where: { {{FIELD}}: {{INPUT_VAR}} },
      });
      expect(prisma.{{MODEL_LOWERCASE}}.{{PRISMA_METHOD}}).toHaveBeenCalledTimes(1);
    });
  });
});
```

**Controller Happy Path Template:**
```typescript
describe('{{METHOD_NAME}}', () => {
  describe('happy paths', () => {
    it('should return {{RESPONSE_DTO}} when successful', async () => {
      // Arrange
      const mock{{MODEL}} = createMock{{MODEL_NAME}}();
      const expectedResponse: {{RESPONSE_DTO}} = {
        id: mock{{MODEL}}.id,
        {{FIELD}}: mock{{MODEL}}.{{FIELD}},
        createdAt: mock{{MODEL}}.createdAt,
        updatedAt: mock{{MODEL}}.updatedAt,
      };
      service.{{SERVICE_METHOD}}.mockResolvedValue(mock{{MODEL}});

      // Act
      const result = await controller.{{CONTROLLER_METHOD}}({{PARAMS}});

      // Assert
      expect(service.{{SERVICE_METHOD}}).toHaveBeenCalledWith({{EXPECTED_ARGS}});
      expect(result).toEqual(expectedResponse);
    });
  });
});
```

---

### Step 6: Write Error Path Tests

**For each public method, generate error path tests for all possible exceptions.**

**Service Error Path Template:**
```typescript
describe('error paths', () => {
  it('should throw NotFoundException when {{CONDITION}}', async () => {
    // Arrange
    const {{INPUT_VAR}} = 'non-existent-id';
    prisma.{{MODEL_LOWERCASE}}.findUnique.mockResolvedValue(null);

    // Act & Assert
    await expect(service.{{METHOD_NAME}}({{INPUT_VAR}})).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.{{METHOD_NAME}}({{INPUT_VAR}})).rejects.toThrow(
      '{{EXPECTED_ERROR_MESSAGE}}',
    );
  });

  it('should throw BadRequestException when {{VALIDATION_FAILS}}', async () => {
    // Arrange
    const invalid{{DTO}} = { {{FIELD}}: '' };

    // Act & Assert
    await expect(service.{{METHOD_NAME}}(invalid{{DTO}})).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should throw InternalServerErrorException when database fails', async () => {
    // Arrange
    const {{INPUT_VAR}} = '{{VALUE}}';
    prisma.{{MODEL_LOWERCASE}}.{{METHOD}}.mockRejectedValue(
      new Error('Database connection error'),
    );

    // Act & Assert
    await expect(service.{{METHOD_NAME}}({{INPUT_VAR}})).rejects.toThrow(
      InternalServerErrorException,
    );
  });
});
```

**Controller Error Path Template:**
```typescript
describe('error paths', () => {
  it('should propagate NotFoundException from service', async () => {
    // Arrange
    const {{INPUT_VAR}} = 'non-existent-id';
    service.{{SERVICE_METHOD}}.mockRejectedValue(
      new NotFoundException('{{ERROR_MESSAGE}}'),
    );

    // Act & Assert
    await expect(controller.{{CONTROLLER_METHOD}}({{INPUT_VAR}})).rejects.toThrow(
      NotFoundException,
    );
    expect(service.{{SERVICE_METHOD}}).toHaveBeenCalledWith({{INPUT_VAR}});
  });
});
```

---

### Step 7: Follow QA Standards

**Ensure all tests comply with `instructions/qa-standards.md`:**

✅ Every public method has tests
✅ Minimum: one happy path, one error path per method
✅ Test file in same folder as source (`.spec.ts`)
✅ PrismaService and all services mocked (no real I/O)
✅ Mocks isolated to what each test needs
✅ No logic in tests (no if/else, loops)
✅ Test names: "should \<behavior\> when \<condition\>"
✅ Describe blocks organize tests by class and method
✅ beforeEach sets up fresh mocks
✅ afterEach clears all mocks
✅ Happy/error paths in nested describes
✅ Arrange-Act-Assert structure with blank lines
✅ Error tests use `expect(...).rejects.toThrow()`
✅ All tests use `async/await`
✅ Tests are independent

---

### Step 8: Output Complete Spec File

**Generate the complete `.spec.ts` file ready to run with no modifications.**

The file must:
- Be runnable with `npm test {{FILE_NAME}}.spec.ts`
- Have zero compilation errors
- Pass all tests
- Achieve minimum 80% coverage for services

---

## Output Format

Produce a **single fenced TypeScript code block** with the complete test file.

**Example:**

```typescript
// src/posts/posts.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PrismaService } from '../prisma/prisma.service';
import { Post } from '@prisma/client';
import { CreatePostDto, UpdatePostDto } from './dto';

type MockPrismaService = {
  post: {
    findMany: jest.Mock;
    findUnique: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };
};

const createMockPrismaService = (): MockPrismaService => ({
  post: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.Mock(),
    delete: jest.fn(),
  },
});

const createMockPost = (overrides?: Partial<Post>): Post => ({
  id: 'test-id',
  title: 'Test Post',
  content: 'Test Content',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
});

describe('PostsService', () => {
  let service: PostsService;
  let prisma: MockPrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        {
          provide: PrismaService,
          useValue: createMockPrismaService(),
        },
      ],
    }).compile();

    service = module.get<PostsService>(PostsService);
    prisma = module.get(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    describe('happy paths', () => {
      it('should return array of posts when posts exist', async () => {
        // Arrange
        const mockPosts = [
          createMockPost({ id: 'post-1' }),
          createMockPost({ id: 'post-2' }),
        ];
        prisma.post.findMany.mockResolvedValue(mockPosts);

        // Act
        const result = await service.findAll();

        // Assert
        expect(result).toEqual(mockPosts);
        expect(prisma.post.findMany).toHaveBeenCalledWith({
          orderBy: { createdAt: 'desc' },
        });
        expect(prisma.post.findMany).toHaveBeenCalledTimes(1);
      });

      it('should return empty array when no posts exist', async () => {
        // Arrange
        prisma.post.findMany.mockResolvedValue([]);

        // Act
        const result = await service.findAll();

        // Assert
        expect(result).toEqual([]);
      });
    });
  });

  describe('findById', () => {
    describe('happy paths', () => {
      it('should return post when valid ID is provided', async () => {
        // Arrange
        const postId = 'test-id';
        const mockPost = createMockPost({ id: postId });
        prisma.post.findUnique.mockResolvedValue(mockPost);

        // Act
        const result = await service.findById(postId);

        // Assert
        expect(result).toEqual(mockPost);
        expect(prisma.post.findUnique).toHaveBeenCalledWith({
          where: { id: postId },
        });
      });
    });

    describe('error paths', () => {
      it('should throw NotFoundException when post does not exist', async () => {
        // Arrange
        const postId = 'non-existent-id';
        prisma.post.findUnique.mockResolvedValue(null);

        // Act & Assert
        await expect(service.findById(postId)).rejects.toThrow(
          NotFoundException,
        );
        await expect(service.findById(postId)).rejects.toThrow(
          `Post with ID ${postId} not found`,
        );
      });
    });
  });

  describe('create', () => {
    describe('happy paths', () => {
      it('should create and return post when valid DTO provided', async () => {
        // Arrange
        const dto: CreatePostDto = {
          title: 'New Post',
          content: 'New Content',
        };
        const mockPost = createMockPost(dto);
        prisma.post.create.mockResolvedValue(mockPost);

        // Act
        const result = await service.create(dto);

        // Assert
        expect(result).toEqual(mockPost);
        expect(prisma.post.create).toHaveBeenCalledWith({
          data: dto,
        });
      });
    });

    describe('error paths', () => {
      it('should throw BadRequestException when database create fails', async () => {
        // Arrange
        const dto: CreatePostDto = {
          title: 'New Post',
          content: 'New Content',
        };
        prisma.post.create.mockRejectedValue(new Error('Database error'));

        // Act & Assert
        await expect(service.create(dto)).rejects.toThrow(
          BadRequestException,
        );
      });
    });
  });

  describe('update', () => {
    describe('happy paths', () => {
      it('should update and return post when valid ID and DTO provided', async () => {
        // Arrange
        const postId = 'test-id';
        const dto: UpdatePostDto = { title: 'Updated Title' };
        const existingPost = createMockPost({ id: postId });
        const updatedPost = createMockPost({ ...existingPost, ...dto });
        prisma.post.findUnique.mockResolvedValue(existingPost);
        prisma.post.update.mockResolvedValue(updatedPost);

        // Act
        const result = await service.update(postId, dto);

        // Assert
        expect(result).toEqual(updatedPost);
        expect(prisma.post.update).toHaveBeenCalledWith({
          where: { id: postId },
          data: dto,
        });
      });
    });

    describe('error paths', () => {
      it('should throw NotFoundException when post does not exist', async () => {
        // Arrange
        const postId = 'non-existent-id';
        const dto: UpdatePostDto = { title: 'Updated' };
        prisma.post.findUnique.mockResolvedValue(null);

        // Act & Assert
        await expect(service.update(postId, dto)).rejects.toThrow(
          NotFoundException,
        );
        expect(prisma.post.update).not.toHaveBeenCalled();
      });
    });
  });

  describe('delete', () => {
    describe('happy paths', () => {
      it('should delete post when valid ID provided', async () => {
        // Arrange
        const postId = 'test-id';
        const mockPost = createMockPost({ id: postId });
        prisma.post.findUnique.mockResolvedValue(mockPost);
        prisma.post.delete.mockResolvedValue(mockPost);

        // Act
        await service.delete(postId);

        // Assert
        expect(prisma.post.delete).toHaveBeenCalledWith({
          where: { id: postId },
        });
      });
    });

    describe('error paths', () => {
      it('should throw NotFoundException when post does not exist', async () => {
        // Arrange
        const postId = 'non-existent-id';
        prisma.post.findUnique.mockResolvedValue(null);

        // Act & Assert
        await expect(service.delete(postId)).rejects.toThrow(
          NotFoundException,
        );
        expect(prisma.post.delete).not.toHaveBeenCalled();
      });
    });
  });
});
```

---

**Prompt Version:** 1.0
**Last Updated:** 2026-04-05
**Test Framework:** Jest
**ORM:** Prisma (mocked)
