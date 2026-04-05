# Skill: Add Unit Tests

## Purpose
Add comprehensive unit tests to an untested or partially tested service or controller file with proper mocking, coverage, and test structure.

## When to Use
- Adding tests to a newly created service or controller
- Improving test coverage for existing code
- Testing a new method added to an existing class

## Prerequisites
- Target file exists (service or controller)
- Jest is configured in the project
- Testing utilities from `@nestjs/testing` available

---

## Step-by-Step Execution

### Step 1: Create Test File

**Create `.spec.ts` file in same folder as source:**

```
src/{{MODULE_NAME}}/
├── {{FILE_NAME}}.ts
└── {{FILE_NAME}}.spec.ts  ← Create this
```

---

### Step 2: Set Up Mock Factories

#### Mock PrismaService

```typescript
type MockPrismaService = {
  {{MODEL_NAME}}: {
    findMany: jest.Mock;
    findUnique: jest.Mock;
    findFirst: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
    updateMany: jest.Mock;
    delete: jest.Mock;
    deleteMany: jest.Mock;
    count: jest.Mock;
  };
  // Add other models as needed
  $transaction: jest.Mock;
};

const createMockPrismaService = (): MockPrismaService => ({
  {{MODEL_NAME}}: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
    count: jest.fn(),
  },
  $transaction: jest.fn((callback) => callback(this)),
});
```

#### Mock Other Services

```typescript
type Mock{{SERVICE_NAME}} = Partial<Record<keyof {{SERVICE_CLASS_NAME}}, jest.Mock>>;

const createMock{{SERVICE_NAME}} = (): Mock{{SERVICE_NAME}} => ({
  {{METHOD_NAME}}: jest.fn(),
  {{SECOND_METHOD_NAME}}: jest.fn(),
});
```

#### Mock Test Data

```typescript
const createMock{{MODEL_NAME}} = (overrides?: Partial<{{MODEL_NAME}}>): {{MODEL_NAME}} => ({
  id: 'default-uuid',
  {{FIELD_NAME}}: '{{DEFAULT_VALUE}}',
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  ...overrides,
});
```

**Example:**
```typescript
const createMockPost = (overrides?: Partial<Post>): Post => ({
  id: 'post-123',
  title: 'Test Post',
  content: 'Test Content',
  published: false,
  authorId: 'user-456',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  deletedAt: null,
  ...overrides,
});
```

---

### Step 3: Set Up Test Module (Service)

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { {{SERVICE_CLASS_NAME}} } from './{{FILE_NAME}}.service';
import { PrismaService } from '../prisma/prisma.service';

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
        // Add other mocked services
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

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Test methods here
});
```

---

### Step 4: Set Up Test Module (Controller)

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { {{CONTROLLER_CLASS_NAME}} } from './{{FILE_NAME}}.controller';
import { {{SERVICE_CLASS_NAME}} } from './{{FILE_NAME}}.service';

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

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // Test methods here
});
```

---

### Step 5: Write Happy Path Tests

**Service Test Template:**

```typescript
describe('{{METHOD_NAME}}', () => {
  describe('happy paths', () => {
    it('should return {{EXPECTED_RESULT}} when {{CONDITION}}', async () => {
      // Arrange
      const {{INPUT_VAR}} = '{{INPUT_VALUE}}';
      const mock{{MODEL}} = createMock{{MODEL_NAME}}({ id: {{INPUT_VAR}} });
      prisma.{{MODEL_LOWERCASE}}.findUnique.mockResolvedValue(mock{{MODEL}});

      // Act
      const result = await service.{{METHOD_NAME}}({{INPUT_VAR}});

      // Assert
      expect(result).toEqual(mock{{MODEL}});
      expect(prisma.{{MODEL_LOWERCASE}}.findUnique).toHaveBeenCalledWith({
        where: { id: {{INPUT_VAR}} },
      });
      expect(prisma.{{MODEL_LOWERCASE}}.findUnique).toHaveBeenCalledTimes(1);
    });
  });
});
```

**Controller Test Template:**

```typescript
describe('{{METHOD_NAME}}', () => {
  describe('happy paths', () => {
    it('should return {{RESPONSE_DTO}} when successful', async () => {
      // Arrange
      const mockId = 'test-id';
      const mock{{MODEL}} = createMock{{MODEL_NAME}}({ id: mockId });
      service.{{SERVICE_METHOD}}.mockResolvedValue(mock{{MODEL}});

      // Act
      const result = await controller.{{CONTROLLER_METHOD}}(mockId);

      // Assert
      expect(service.{{SERVICE_METHOD}}).toHaveBeenCalledWith(mockId);
      expect(result).toEqual({
        id: mock{{MODEL}}.id,
        {{FIELD}}: mock{{MODEL}}.{{FIELD}},
        // ... other response DTO fields
      });
    });
  });
});
```

---

### Step 6: Write Error Path Tests

**Service Error Tests:**

```typescript
describe('error paths', () => {
  it('should throw NotFoundException when {{ENTITY}} does not exist', async () => {
    // Arrange
    const nonExistentId = 'non-existent-id';
    prisma.{{MODEL_LOWERCASE}}.findUnique.mockResolvedValue(null);

    // Act & Assert
    await expect(service.{{METHOD_NAME}}(nonExistentId)).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.{{METHOD_NAME}}(nonExistentId)).rejects.toThrow(
      '{{EXPECTED_ERROR_MESSAGE}}',
    );
  });

  it('should throw BadRequestException when {{VALIDATION_FAILS}}', async () => {
    // Arrange
    const invalidDto = { {{FIELD}}: '' };

    // Act & Assert
    await expect(service.{{METHOD_NAME}}(invalidDto)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should throw InternalServerErrorException when database fails', async () => {
    // Arrange
    const {{INPUT}} = '{{VALUE}}';
    prisma.{{MODEL_LOWERCASE}}.{{METHOD}}.mockRejectedValue(
      new Error('Database error'),
    );

    // Act & Assert
    await expect(service.{{METHOD_NAME}}({{INPUT}})).rejects.toThrow(
      InternalServerErrorException,
    );
  });
});
```

**Controller Error Tests:**

```typescript
describe('error paths', () => {
  it('should propagate NotFoundException from service', async () => {
    // Arrange
    const nonExistentId = 'non-existent';
    service.{{SERVICE_METHOD}}.mockRejectedValue(
      new NotFoundException('{{ERROR_MESSAGE}}'),
    );

    // Act & Assert
    await expect(
      controller.{{CONTROLLER_METHOD}}(nonExistentId),
    ).rejects.toThrow(NotFoundException);
  });
});
```

---

### Step 7: Test Edge Cases

```typescript
describe('edge cases', () => {
  it('should return empty array when no {{ENTITIES}} exist', async () => {
    // Arrange
    prisma.{{MODEL_LOWERCASE}}.findMany.mockResolvedValue([]);

    // Act
    const result = await service.findAll();

    // Assert
    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
  });

  it('should handle pagination at boundary', async () => {
    // Arrange
    const lastPage = 5;
    const limit = 10;
    const partialResults = [createMock{{MODEL_NAME}}()];
    prisma.{{MODEL_LOWERCASE}}.findMany.mockResolvedValue(partialResults);

    // Act
    const result = await service.findAll({ page: lastPage, limit });

    // Assert
    expect(result).toHaveLength(1);
  });

  it('should handle null optional parameters', async () => {
    // Arrange
    const mockResult = createMock{{MODEL_NAME}}();
    prisma.{{MODEL_LOWERCASE}}.create.mockResolvedValue(mockResult);

    // Act
    const result = await service.create({ required: 'value', optional: null });

    // Assert
    expect(result).toEqual(mockResult);
  });
});
```

---

## Complete Example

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
    update: jest.fn(),
    delete: jest.fn(),
  },
});

const createMockPost = (overrides?: Partial<Post>): Post => ({
  id: 'post-123',
  title: 'Test Post',
  content: 'Test Content',
  published: false,
  authorId: 'user-456',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  deletedAt: null,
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
      it('should return post when valid ID provided', async () => {
        // Arrange
        const postId = 'post-123';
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
        prisma.post.findUnique.mockResolvedValue(null);

        // Act & Assert
        await expect(service.findById('non-existent')).rejects.toThrow(
          NotFoundException,
        );
        await expect(service.findById('non-existent')).rejects.toThrow(
          'Post with ID non-existent not found',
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
          content: 'Content',
        };
        const mockPost = createMockPost(dto);
        prisma.post.create.mockResolvedValue(mockPost);

        // Act
        const result = await service.create(dto);

        // Assert
        expect(result).toEqual(mockPost);
        expect(prisma.post.create).toHaveBeenCalledWith({ data: dto });
      });
    });

    describe('error paths', () => {
      it('should throw BadRequestException when create fails', async () => {
        // Arrange
        const dto: CreatePostDto = { title: 'Test', content: 'Test' };
        prisma.post.create.mockRejectedValue(new Error('DB error'));

        // Act & Assert
        await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      });
    });
  });
});
```

---

## Checklist

- [ ] Test file created with `.spec.ts` extension
- [ ] All necessary imports added
- [ ] Mock factories created for PrismaService
- [ ] Mock factories created for other services
- [ ] Mock data factories created
- [ ] `beforeEach` sets up test module
- [ ] `afterEach` clears all mocks
- [ ] Main `describe` block for class
- [ ] Nested `describe` blocks for each method
- [ ] Happy path tests for all public methods
- [ ] Error path tests for all exceptions
- [ ] Edge cases tested
- [ ] Tests follow Arrange-Act-Assert
- [ ] Test names follow "should \<behavior\> when \<condition\>"
- [ ] No logic in tests
- [ ] All mocks are isolated
- [ ] Tests are independent
- [ ] All tests pass: `npm test`
- [ ] Coverage meets minimum (80% for services)

---

**Skill Version:** 1.0
**Last Updated:** 2026-04-05
