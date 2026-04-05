# QA Standards

This document defines the mandatory quality assurance and testing standards for all code in this NestJS monolith project. All tests must follow these rules to ensure consistency, maintainability, and reliability.

---

## UNIT TEST RULES (Jest)

### 1. Service Test Coverage
Every public service method **must** have at least one corresponding unit test.

**Rule:**
- All public methods in `*.service.ts` files must be tested
- Private methods are tested indirectly through public method tests
- Minimum coverage: 80% branch coverage for services

**Example:**
```typescript
// posts.service.ts
export class PostsService {
  async findAll() { ... }      // ✅ Must have test
  async findById(id) { ... }   // ✅ Must have test
  async create(dto) { ... }    // ✅ Must have test
  private validate() { ... }   // ℹ️ Tested via public methods
}
```

### 2. Controller Test Coverage
Controllers must be tested for:
- ✅ Correct service method delegation
- ✅ Correct HTTP status codes
- ✅ Correct DTO mapping (request → service)
- ✅ Correct response mapping (service → response DTO)
- ✅ Proper error propagation

**Example test:**
```typescript
it('should return PostResponseDto when post found', async () => {
  const mockPost = { id: '1', title: 'Test', content: 'Content' };
  service.findById.mockResolvedValue(mockPost);

  const result = await controller.findOne('1');

  expect(service.findById).toHaveBeenCalledWith('1');
  expect(result).toEqual({
    id: mockPost.id,
    title: mockPost.title,
    content: mockPost.content,
  });
});
```

### 3. Test File Location
Tests live in the **same folder** as the file under test.

**Naming convention:** `<file>.spec.ts`

**Examples:**
```
src/posts/
├── posts.service.ts
├── posts.service.spec.ts     ✅ Same folder
├── posts.controller.ts
└── posts.controller.spec.ts  ✅ Same folder
```

❌ **Incorrect:**
```
src/posts/posts.service.ts
test/posts/posts.service.spec.ts  ❌ Wrong location
```

### 4. No Real I/O
No real database connections, file system access, or network calls in unit tests.

**Rules:**
- Mock `PrismaService` completely
- Mock all external services
- Mock all third-party libraries (email, SMS, etc.)
- Tests must run without any external dependencies

✅ **Correct:**
```typescript
const mockPrismaService = {
  post: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
};
```

❌ **Incorrect:**
```typescript
// ❌ Using real PrismaService
const prisma = new PrismaService();
```

### 5. Mock Strategy
Use appropriate mocking techniques:

**Simple mocks:** Use `jest.fn()` for simple function mocks.
```typescript
const mockFunction = jest.fn().mockResolvedValue('result');
```

**Complex mocks:** Use custom mock factory functions for dependencies with multiple methods.
```typescript
const createMockPrismaService = () => ({
  post: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
});
```

### 6. Minimum Test Cases
Each test file must have **at minimum**:
- ✅ One happy-path test per public method
- ✅ One validation/error-path test per public method

**Example:**
```typescript
describe('PostsService', () => {
  describe('findById', () => {
    it('should return post when ID exists', async () => {
      // Happy path
    });

    it('should throw NotFoundException when ID does not exist', async () => {
      // Error path
    });
  });
});
```

### 7. Mock Isolation
Mock only what is needed for the specific test.

**Rules:**
- Avoid over-mocking (creating mocks for unused dependencies)
- Each test should set up only the mocks it needs
- Don't create "god mocks" that try to cover all scenarios

✅ **Correct:**
```typescript
it('should create post', async () => {
  // Only mock what this test needs
  prisma.post.create.mockResolvedValue(mockPost);

  const result = await service.create(dto);

  expect(result).toEqual(mockPost);
});
```

### 8. No Test Logic
Avoid logic inside tests.

**Rules:**
- No `if/else` statements in tests
- No loops in tests
- No computed assertions
- One clear assertion focus per test

❌ **Incorrect:**
```typescript
it('should handle posts', async () => {
  const posts = await service.findAll();

  if (posts.length > 0) { // ❌ Logic in test
    expect(posts[0]).toHaveProperty('title');
  }
});
```

✅ **Correct:**
```typescript
it('should return array of posts', async () => {
  prisma.post.findMany.mockResolvedValue([mockPost1, mockPost2]);

  const result = await service.findAll();

  expect(result).toHaveLength(2);
  expect(result[0]).toEqual(mockPost1);
});
```

### 9. Test Description Format
Test descriptions must follow the pattern: **"should \<expected behavior\> when \<condition\>"**

✅ **Correct:**
```typescript
it('should return user when valid ID is provided', async () => { ... });
it('should throw NotFoundException when user does not exist', async () => { ... });
it('should create post when valid DTO is provided', async () => { ... });
```

❌ **Incorrect:**
```typescript
it('gets user', async () => { ... }); // ❌ Not descriptive
it('test findById', async () => { ... }); // ❌ Not behavioral
it('should work', async () => { ... }); // ❌ Too vague
```

### 10. Coverage Targets
Maintain minimum branch coverage targets:

**Overall project:** 60% branch coverage minimum
**Services:** 80% branch coverage minimum
**Controllers:** 60% branch coverage minimum

**Check coverage:**
```bash
npm test -- --coverage
```

---

## TEST STRUCTURE

### 11. Describe Blocks
Wrap all tests for a class in a `describe('<ClassName>', () => {})` block.

**Pattern:**
```typescript
describe('PostsService', () => {
  describe('findById', () => {
    // Tests for findById method
  });

  describe('create', () => {
    // Tests for create method
  });
});
```

### 12. beforeEach Setup
Use `beforeEach` to set up fresh mocks and instantiate the system under test.

**Purpose:** Ensures test isolation and prevents state leakage between tests.

✅ **Correct:**
```typescript
describe('PostsService', () => {
  let service: PostsService;
  let prisma: DeepMockProxy<PrismaService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        {
          provide: PrismaService,
          useValue: mockDeep<PrismaService>(),
        },
      ],
    }).compile();

    service = module.get<PostsService>(PostsService);
    prisma = module.get(PrismaService);
  });

  // Tests use fresh service and prisma instances
});
```

### 13. afterEach Cleanup
Use `afterEach` to clear mocks with `jest.clearAllMocks()`.

**Purpose:** Prevents mock state from leaking between tests.

```typescript
afterEach(() => {
  jest.clearAllMocks();
});
```

### 14. Nested Describe Blocks
Group happy paths and error paths in nested `describe` blocks for better organization.

**Pattern:**
```typescript
describe('PostsService', () => {
  describe('findById', () => {
    describe('happy paths', () => {
      it('should return post when valid ID provided', async () => { ... });
      it('should include relations when specified', async () => { ... });
    });

    describe('error paths', () => {
      it('should throw NotFoundException when post not found', async () => { ... });
      it('should throw BadRequestException when ID is invalid', async () => { ... });
    });
  });
});
```

### 15. Arrange-Act-Assert Pattern
Structure tests clearly with three sections: **Arrange**, **Act**, **Assert**.

**Use blank lines to separate sections.**

```typescript
it('should return post when valid ID provided', async () => {
  // Arrange
  const postId = 'test-id';
  const mockPost = { id: postId, title: 'Test', content: 'Content' };
  prisma.post.findUnique.mockResolvedValue(mockPost);

  // Act
  const result = await service.findById(postId);

  // Assert
  expect(result).toEqual(mockPost);
  expect(prisma.post.findUnique).toHaveBeenCalledWith({
    where: { id: postId },
  });
});
```

### 16. Mock Data Factories
Create reusable mock data factory functions for models and DTOs.

**Location:** Keep them in a `__mocks__` or `test-utils` folder, or at the top of the spec file.

**Example:**
```typescript
// test-utils/factories/post.factory.ts
export const createMockPost = (overrides?: Partial<Post>): Post => ({
  id: 'default-id',
  title: 'Default Title',
  content: 'Default Content',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
});

// Usage in tests
const post1 = createMockPost({ id: 'post-1', title: 'Custom Title' });
const post2 = createMockPost({ id: 'post-2' });
```

### 17. Spy vs Mock
Use the appropriate technique:

**Spy:** Use `jest.spyOn()` when you need to verify that a method was called.
```typescript
const spy = jest.spyOn(service, 'findById');
await service.findById('123');
expect(spy).toHaveBeenCalledWith('123');
```

**Mock:** Use `jest.fn()` when you need to replace implementation entirely.
```typescript
const mockFindById = jest.fn().mockResolvedValue(mockPost);
```

### 18. Error Testing
When testing error paths, use `expect(...).rejects.toThrow()` for async methods.

**Verify both exception type and message when relevant.**

✅ **Correct:**
```typescript
it('should throw NotFoundException when post not found', async () => {
  prisma.post.findUnique.mockResolvedValue(null);

  await expect(service.findById('non-existent')).rejects.toThrow(
    NotFoundException,
  );

  await expect(service.findById('non-existent')).rejects.toThrow(
    'Post with ID non-existent not found',
  );
});
```

### 19. Async Test Handling
Always return promises from async tests or use `async/await`.

**Rules:**
- Never mix callbacks and promises in tests
- Always `await` async operations in tests
- Use `async` keyword on test functions that contain `await`

✅ **Correct:**
```typescript
it('should create post', async () => {
  const result = await service.create(dto);
  expect(result).toBeDefined();
});
```

❌ **Incorrect:**
```typescript
it('should create post', () => { // ❌ Missing async
  const result = await service.create(dto);
  expect(result).toBeDefined();
});
```

### 20. Test Independence
Each test must be runnable independently and in any order.

**Rules:**
- Tests must not depend on execution order
- Tests must not share state
- Each test sets up its own data
- Use `beforeEach` to ensure fresh state

✅ **Correct:**
```typescript
describe('PostsService', () => {
  beforeEach(() => {
    // Fresh setup for each test
  });

  it('test 1', async () => {
    // Can run independently
  });

  it('test 2', async () => {
    // Can run independently
  });
});
```

❌ **Incorrect:**
```typescript
describe('PostsService', () => {
  let sharedPost; // ❌ Shared state

  it('test 1', async () => {
    sharedPost = await service.create(dto);
  });

  it('test 2', async () => {
    // ❌ Depends on test 1 running first
    const result = await service.findById(sharedPost.id);
  });
});
```

---

## SUMMARY CHECKLIST

Before committing tests, verify:

- [ ] Every public service method has tests
- [ ] Controllers test delegation, status codes, DTO mapping
- [ ] Test files are in same folder as source (`.spec.ts`)
- [ ] PrismaService and all services are mocked
- [ ] No real database, file system, or network calls
- [ ] Minimum tests: one happy path, one error path per method
- [ ] Mocks are isolated to what each test needs
- [ ] No logic in tests (no if/else, loops)
- [ ] Test names follow "should \<behavior\> when \<condition\>"
- [ ] Coverage meets targets (80% services, 60% overall)
- [ ] Tests wrapped in `describe('<ClassName>')` blocks
- [ ] `beforeEach` sets up fresh mocks
- [ ] `afterEach` clears all mocks
- [ ] Happy/error paths grouped in nested describes
- [ ] Tests use Arrange-Act-Assert structure
- [ ] Mock data factories created for reusable test data
- [ ] Spies used to verify calls, mocks to replace implementation
- [ ] Error tests use `expect(...).rejects.toThrow()`
- [ ] All async tests use `async/await`
- [ ] Tests are independent and can run in any order

---

## RUNNING TESTS

**Run all tests:**
```bash
npm test
```

**Run tests in watch mode:**
```bash
npm test -- --watch
```

**Run tests with coverage:**
```bash
npm test -- --coverage
```

**Run specific test file:**
```bash
npm test posts.service.spec.ts
```

**Run tests matching pattern:**
```bash
npm test -- --testNamePattern="findById"
```

---

**Last Updated:** 2026-04-05
**Version:** 1.1
**Applies to:** All tests in this NestJS monolith project
