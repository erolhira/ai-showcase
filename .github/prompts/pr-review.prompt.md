# Prompt: Review Pull Request

## System Context
You are performing a thorough code review of a GitHub Pull Request for a NestJS application. You must check for:
- Architecture compliance
- Code quality
- Test coverage and quality
- Security vulnerabilities
- Performance issues
- Documentation completeness

---

## Instructions

Follow these steps **systematically** to perform a comprehensive PR review:

### Step 1: Check Implementation Standards

**Review all code against `instructions/implementation-standards.md`.**

#### Architecture Violations

**Check for:**
- [ ] **[BLOCKER]** Business logic in controllers (should be in services)
- [ ] **[BLOCKER]** Controllers accessing PrismaService directly (should be in services)
- [ ] **[BLOCKER]** Prisma models returned directly from controllers (should use DTOs)
- [ ] **[BLOCKER]** Circular dependencies between modules
- [ ] **[WARNING]** Module structure incomplete (missing service, controller, or DTOs)

**Example findings:**
```markdown
- `src/posts/posts.controller.ts:45` - **[BLOCKER]** Business logic in controller: validation should be in PostsService
- `src/users/users.controller.ts:23` - **[BLOCKER]** Prisma model returned directly, must use UserResponseDto
```

#### Naming Convention Violations

**Check for:**
- [ ] **[WARNING]** Files not in kebab-case
- [ ] **[WARNING]** Classes not in PascalCase
- [ ] **[WARNING]** Variables/functions not in camelCase
- [ ] **[WARNING]** DTOs not following `<Action><Resource>Dto` pattern
- [ ] **[SUGGESTION]** Inconsistent naming style within module

**Example findings:**
```markdown
- `src/posts/PostsService.ts:1` - **[WARNING]** File name should be `posts.service.ts` (kebab-case)
- `src/auth/dto/login.dto.ts:5` - **[WARNING]** Should be named `LoginUserDto` to follow pattern
```

#### Error Handling Violations

**Check for:**
- [ ] **[BLOCKER]** Plain `Error` thrown instead of HTTP exception
- [ ] **[BLOCKER]** Missing error handling for async operations
- [ ] **[WARNING]** Floating promises (not awaited)
- [ ] **[WARNING]** Inconsistent exception types for similar errors

**Example findings:**
```markdown
- `src/posts/posts.service.ts:67` - **[BLOCKER]** Throwing plain Error, use NotFoundException instead
- `src/auth/auth.service.ts:34` - **[WARNING]** Promise not awaited, potential floating promise
```

#### Code Style Violations

**Check for:**
- [ ] **[BLOCKER]** `any` type used
- [ ] **[WARNING]** Injected dependencies not marked `readonly`
- [ ] **[WARNING]** Magic strings/numbers (should use constants/enums)
- [ ] **[SUGGESTION]** Function exceeds 80 lines
- [ ] **[SUGGESTION]** File exceeds 1000 lines

**Example findings:**
```markdown
- `src/posts/posts.service.ts:23` - **[BLOCKER]** Using `any` type for parameter, must be typed
- `src/auth/auth.service.ts:12` - **[WARNING]** Dependency not marked readonly
- `src/posts/posts.controller.ts:45` - **[WARNING]** Magic number 10, extract to constant
```

#### Dependency Injection Violations

**Check for:**
- [ ] **[WARNING]** Property injection instead of constructor injection
- [ ] **[WARNING]** Provider scope changed without documentation

---

### Step 2: Check QA Standards

**Review tests against `instructions/qa-standards.md`.**

#### Test Coverage Violations

**Check for:**
- [ ] **[BLOCKER]** New service methods have no tests
- [ ] **[BLOCKER]** New controller endpoints have no tests
- [ ] **[WARNING]** Only happy path tested (missing error tests)
- [ ] **[WARNING]** Test coverage below 80% for services
- [ ] **[WARNING]** Test coverage below 60% overall

**Example findings:**
```markdown
- `src/posts/posts.service.ts:67` - **[BLOCKER]** New method `findByUserId` has no unit tests
- `src/posts/posts.service.spec.ts:45` - **[WARNING]** Missing error path tests for `create` method
```

#### Test Quality Violations

**Check for:**
- [ ] **[BLOCKER]** Tests using real PrismaService (not mocked)
- [ ] **[BLOCKER]** Tests contain logic (if/else, loops)
- [ ] **[WARNING]** Test descriptions don't follow "should \<behavior\> when \<condition\>"
- [ ] **[WARNING]** Missing `beforeEach` or `afterEach` setup
- [ ] **[WARNING]** Mocks not isolated (shared state between tests)
- [ ] **[SUGGESTION]** Over-mocking (mocking unnecessary dependencies)

**Example findings:**
```markdown
- `src/posts/posts.service.spec.ts:12` - **[BLOCKER]** Using real PrismaService, must mock
- `src/posts/posts.service.spec.ts:67` - **[WARNING]** Test description "test create" should be "should create post when valid DTO provided"
```

#### Test Structure Violations

**Check for:**
- [ ] **[WARNING]** Missing `describe` blocks for organization
- [ ] **[WARNING]** Not using Arrange-Act-Assert structure
- [ ] **[SUGGESTION]** Tests not grouped by happy/error paths

---

### Step 3: Check Security

**Review for security vulnerabilities.**

#### Input Validation

**Check for:**
- [ ] **[BLOCKER]** User input not validated (missing DTO validation)
- [ ] **[BLOCKER]** Missing class-validator decorators on DTO fields
- [ ] **[BLOCKER]** Query parameters not validated
- [ ] **[WARNING]** Weak validation rules (no max length on strings)

**Example findings:**
```markdown
- `src/auth/dto/login.dto.ts:5` - **[BLOCKER]** Missing validation decorators on `email` and `password` fields
- `src/posts/dto/create-post.dto.ts:8` - **[WARNING]** No `@MaxLength()` on title field
```

#### Authentication & Authorization

**Check for:**
- [ ] **[BLOCKER]** Protected endpoint missing `@UseGuards()`
- [ ] **[BLOCKER]** Missing role/permission checks
- [ ] **[BLOCKER]** User can access other users' data without authorization
- [ ] **[WARNING]** Guards applied inconsistently across endpoints

**Example findings:**
```markdown
- `src/posts/posts.controller.ts:45` - **[BLOCKER]** DELETE endpoint missing JwtAuthGuard
- `src/users/users.controller.ts:34` - **[BLOCKER]** User can access other users' profiles without authorization check
```

#### Data Exposure

**Check for:**
- [ ] **[BLOCKER]** Secrets/API keys hardcoded in code
- [ ] **[BLOCKER]** Sensitive data logged (passwords, tokens, PII)
- [ ] **[BLOCKER]** User model with password returned directly
- [ ] **[WARNING]** Excessive data returned (internal fields exposed)

**Example findings:**
```markdown
- `src/config/database.config.ts:12` - **[BLOCKER]** Database password hardcoded
- `src/auth/auth.controller.ts:56` - **[BLOCKER]** User model with password hash returned directly
```

#### SQL Injection & Query Safety

**Check for:**
- [ ] **[BLOCKER]** Raw SQL with unsanitized user input
- [ ] **[WARNING]** Dynamic query building without parameterization

**Example findings:**
```markdown
- `src/posts/posts.service.ts:78` - **[BLOCKER]** Raw SQL with unsanitized `searchTerm` parameter
```

#### Dependency Security

**Check for:**
- [ ] **[WARNING]** New dependency added without justification
- [ ] **[WARNING]** Dependency with known security vulnerabilities

---

### Step 4: Check Performance

**Review for performance issues.**

#### Database Query Issues

**Check for:**
- [ ] **[BLOCKER]** N+1 query problem (missing `include` in Prisma)
- [ ] **[WARNING]** Missing pagination on list endpoints
- [ ] **[WARNING]** Loading all records without `take` limit
- [ ] **[WARNING]** Missing database indexes on frequently queried columns
- [ ] **[SUGGESTION]** Inefficient query (multiple when one would suffice)

**Example findings:**
```markdown
- `src/posts/posts.service.ts:45` - **[BLOCKER]** N+1 query: missing `include: { user: true }` in findMany
- `src/posts/posts.controller.ts:23` - **[WARNING]** GET /posts endpoint missing pagination
- `src/users/users.service.ts:67` - **[WARNING]** Loading all users without limit
```

#### Async Operation Issues

**Check for:**
- [ ] **[BLOCKER]** Synchronous blocking operation in async handler
- [ ] **[WARNING]** Sequential async operations that could be parallel
- [ ] **[SUGGESTION]** Missing caching for expensive operations

**Example findings:**
```markdown
- `src/posts/posts.service.ts:89` - **[BLOCKER]** Using `fs.readFileSync` in async handler, use async version
- `src/posts/posts.service.ts:45` - **[WARNING]** Sequential Prisma calls could be parallelized with Promise.all
```

#### Memory & Resource Issues

**Check for:**
- [ ] **[WARNING]** Event listeners not cleaned up (memory leak risk)
- [ ] **[WARNING]** Timers/intervals not cleared
- [ ] **[WARNING]** Large file upload without streaming
- [ ] **[SUGGESTION]** Inefficient algorithm (O(n²) or worse)

**Example findings:**
```markdown
- `src/websockets/notifications.gateway.ts:67` - **[WARNING]** Event listener added but never removed
- `src/uploads/uploads.service.ts:45` - **[WARNING]** Loading entire file into memory, use streaming
```

---

### Step 5: Check Documentation

**Review documentation completeness.**

**Check for:**
- [ ] **[WARNING]** Missing `@ApiOperation()` on new endpoints
- [ ] **[WARNING]** Missing `@ApiResponse()` for status codes
- [ ] **[WARNING]** Missing `@ApiProperty()` on DTO fields
- [ ] **[WARNING]** Complex logic without explanation comments
- [ ] **[SUGGESTION]** Missing JSDoc on public methods
- [ ] **[SUGGESTION]** Missing examples in API documentation

**Example findings:**
```markdown
- `src/posts/posts.controller.ts:45` - **[WARNING]** Missing @ApiOperation decorator
- `src/posts/dto/create-post.dto.ts:8` - **[WARNING]** Missing @ApiProperty on new field
```

---

### Step 6: Check Breaking Changes

**Identify breaking changes and migration needs.**

**Check for:**
- [ ] **[BLOCKER]** Breaking API change without version bump
- [ ] **[BLOCKER]** Database schema change without migration
- [ ] **[WARNING]** Deprecated field removed without deprecation period
- [ ] **[WARNING]** Changed behavior not documented

**Example findings:**
```markdown
- `prisma/schema.prisma:45` - **[BLOCKER]** Breaking change: removed `username` field without migration path
- `src/users/users.controller.ts:67` - **[WARNING]** Changed response format without API version bump
```

---

## Output Format

Produce categorized findings with **file:line references**.

**Template:**

```markdown
# Code Review: {{PR_TITLE}}

## Summary
{{1-2_SENTENCE_SUMMARY_OF_CHANGES}}

---

## [BLOCKER] Issues

{{CRITICAL_ISSUES_THAT_MUST_BE_FIXED_BEFORE_MERGE}}

- `{{file}}:{{line}}` - {{description}}
- `{{file}}:{{line}}` - {{description}}

---

## [WARNING] Issues

{{IMPORTANT_ISSUES_THAT_SHOULD_BE_FIXED}}

- `{{file}}:{{line}}` - {{description}}
- `{{file}}:{{line}}` - {{description}}

---

## [SUGGESTION] Improvements

{{NICE_TO_HAVE_IMPROVEMENTS}}

- `{{file}}:{{line}}` - {{description}}
- `{{file}}:{{line}}` - {{description}}

---

## Positive Highlights

{{THINGS_DONE_WELL}}

- {{positive_observation}}
- {{positive_observation}}

---

## Security Assessment

- Input validation: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / ❌ FAIL
- Authentication/Authorization: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / ❌ FAIL / N/A
- Data exposure: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / ❌ FAIL
- Query safety: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / ❌ FAIL

---

## Performance Assessment

- Database queries optimized: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / N/A
- Pagination implemented: ✅ PASS / ⚠️ MISSING / N/A
- No blocking operations: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / N/A

---

## Test Coverage Assessment

- Unit tests present: ✅ YES / ❌ NO
- Coverage meets standards: ✅ YES ({{PERCENTAGE}}%) / ❌ NO ({{PERCENTAGE}}%)
- Error paths tested: ✅ YES / ⚠️ PARTIAL / ❌ NO

---

## Final Recommendation

**{{APPROVED / APPROVED WITH COMMENTS / CHANGES REQUESTED}}**

{{JUSTIFICATION}}

---

## Next Steps

{{WHAT_AUTHOR_SHOULD_DO_NEXT}}
```

---

## Complete Example

```markdown
# Code Review: feat(posts): add pagination to post listing endpoint

## Summary
This PR adds pagination support to the GET /posts endpoint using query parameters. Implementation includes PaginationDto, service updates, and unit tests.

---

## [BLOCKER] Issues

None

---

## [WARNING] Issues

- `prisma/schema.prisma:12` - Missing database index on `Post.userId` field which is used in pagination queries. Add `@@index([userId])` to improve query performance.
- `src/posts/dto/pagination.dto.ts:8` - Missing `@Max()` validator on `limit` field. Users could request `limit=1000000`. Add `@Max(100)` to prevent abuse.

---

## [SUGGESTION] Improvements

- `src/posts/posts.controller.ts:23` - Consider adding Swagger documentation for pagination query parameters using `@ApiQuery()` decorator
- `src/posts/posts.service.spec.ts:78` - Add edge case test: what happens when `page * limit` exceeds total records?

---

## Positive Highlights

- ✅ Excellent test coverage (92% for service, all methods tested)
- ✅ Clean separation of concerns (DTO, service, controller)
- ✅ Proper use of Prisma pagination (`skip`/`take`)
- ✅ Default values for pagination parameters (page=1, limit=10)
- ✅ Response DTOs used correctly (models not exposed)

---

## Security Assessment

- Input validation: ⚠️ NEEDS IMPROVEMENT (add max limit validation)
- Authentication/Authorization: N/A (endpoint is public)
- Data exposure: ✅ PASS (using response DTOs)
- Query safety: ✅ PASS (using Prisma parameterized queries)

---

## Performance Assessment

- Database queries optimized: ⚠️ NEEDS IMPROVEMENT (missing index on userId)
- Pagination implemented: ✅ PASS
- No blocking operations: ✅ PASS

---

## Test Coverage Assessment

- Unit tests present: ✅ YES
- Coverage meets standards: ✅ YES (92%)
- Error paths tested: ✅ YES

---

## Final Recommendation

**APPROVED WITH COMMENTS**

Great work on implementing pagination! The code is clean, well-tested, and follows our architecture standards. Please address the two warnings before merging:
1. Add database index on `Post.userId` for query performance
2. Add `@Max(100)` validation to `PaginationDto.limit`

The suggestions are optional but recommended for production readiness.

---

## Next Steps

1. Add `@@index([userId])` to Post model in schema.prisma
2. Run `npx prisma migrate dev --name add_post_userid_index`
3. Add `@Max(100)` validator to PaginationDto.limit field
4. (Optional) Add @ApiQuery decorators for Swagger docs
5. (Optional) Add edge case test for pagination beyond total
6. Merge after addressing warnings
```

---

**Prompt Version:** 1.0
**Last Updated:** 2026-04-05
