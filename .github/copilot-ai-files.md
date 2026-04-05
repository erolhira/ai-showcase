# Copilot AI Files Configuration

Comprehensive GitHub Copilot configuration for NestJS monolith development with implementation standards, reusable prompts, and engineering skills.

---

## 1. instructions/

### instructions/implementation-standards.md

```markdown
# Implementation Standards

## ARCHITECTURE & MODULE RULES

1. **Module Structure**: Every domain feature lives in its own NestJS module (module, controller, service, dto, spec files minimum).
2. **Controller Responsibility**: Controllers handle only HTTP concerns (validation, transformation, response). Zero business logic.
3. **Service Responsibility**: Services own all business logic. Must be stateless and injectable.
4. **Data Access Layer**: Only services with injected PrismaService touch the database. No raw SQL queries unless absolutely necessary.
5. **DTO Validation**: DTOs must use class-validator decorators. No plain interfaces as request bodies.
6. **Model Exposure**: Never return Prisma models directly. Use response DTOs or mappers.
7. **Circular Dependencies**: Forbidden. Use forwardRef only as last resort with documented reason.

## NAMING CONVENTIONS

8. **Files**: kebab-case
9. **Classes**: PascalCase
10. **Variables/Functions**: camelCase
11. **Module Folders**: Mirror module class name prefix (auth/ → AuthModule)
12. **Request DTOs**: `<Action><Resource>Dto` (CreatePostDto, UpdateUserDto)
13. **Response DTOs**: `<Resource>ResponseDto`
14. **Services**: `<Resource>Service`
15. **Controllers**: `<Resource>Controller`

## ERROR HANDLING

16. **HTTP Exceptions**: Use NestJS built-in classes only (NotFoundException, BadRequestException, etc.)
17. **No Plain Errors**: Never throw plain Error objects from services.
18. **Promise Handling**: All async operations must have error handling. No floating promises.
19. **Global Filter**: Register global exception filter in main.ts.

## CODE STYLE

20. **TypeScript Strict**: No `any` type. Enable `strict: true` in tsconfig.
21. **Async/Await**: Properly await all async functions. Enable no-floating-promises ESLint rule.
22. **Readonly Dependencies**: Prefer readonly on injected dependencies.
23. **No Magic Strings**: Use enums or constants.
24. **Function Length**: Max 60 lines. Refactor longer functions.
25. **File Length**: Max 1000 lines.

## DEPENDENCY INJECTION

26. **Constructor Injection**: Always. Property injection forbidden except in decorator scenarios.
27. **Scope**: Default (singleton) unless documented otherwise.
```

### instructions/qa-standards.md

```markdown
# QA Standards

## UNIT TEST RULES

1. **Service Coverage**: Every public service method must have unit tests.
2. **Controller Coverage**: Test service delegation, HTTP status codes, DTO mapping, error propagation.
3. **Test Location**: Same folder as source, named `<file>.spec.ts`.
4. **No Real I/O**: Mock PrismaService, all services, and external dependencies.
5. **Mock Strategy**: jest.fn() for simple mocks, factory functions for complex.
6. **Minimum Tests**: One happy-path test, one error-path test per method.
7. **Mock Isolation**: Mock only what's needed. Avoid over-mocking.
8. **No Test Logic**: No if/else, loops. One assertion focus per test.
9. **Test Names**: "should <behavior> when <condition>"
10. **Coverage Targets**: 60% overall, 80% for services.

## TEST STRUCTURE

11. **Describe Blocks**: Wrap tests in `describe('<ClassName>', () => {})`
12. **beforeEach**: Set up fresh mocks and system under test
13. **afterEach**: Clear mocks with jest.clearAllMocks()
14. **Nested Describes**: Group happy/error paths
15. **Arrange-Act-Assert**: Use three clear sections with blank lines
16. **Mock Factories**: Create reusable mock data in test-utils
17. **Spy vs Mock**: Spy to verify calls, mock to replace implementation
18. **Error Testing**: Use expect(...).rejects.toThrow(ExceptionClass)
19. **Async Handling**: Always return promises or use async/await
20. **Test Independence**: Runnable in any order, no shared state
```

---

## 2. prompts/

### prompts/implement-feature.prompt.md

```markdown
# Implement Feature End-to-End

**Context**: Implementing new feature in NestJS monolith following enterprise standards.

**Steps**:
1. Identify or create module for feature domain
2. Create request/response DTOs with class-validator decorators
3. Define or update Prisma schema model
4. Implement service method with PrismaService and error handling
5. Add controller endpoint with HTTP verb, guards, decorators
6. Register in module's providers/controllers/exports
7. Follow all rules in implementation-standards.md

**Output**: Each file as fenced code block with path comment.
```

### prompts/add-unit-tests.prompt.md

```markdown
# Add Unit Tests

**Context**: Writing comprehensive Jest unit tests for existing NestJS service/controller.

**Steps**:
1. Read target file, list all public methods
2. Generate describe block for each method (happy paths + error paths)
3. Mock all injected dependencies with jest.fn()
4. Follow all qa-standards.md rules
5. Output complete .spec.ts file ready to run

**Output**: Single fenced TypeScript block with complete test file.
```

### prompts/create-pr.prompt.md

```markdown
# Create Pull Request

**Context**: Preparing GitHub PR following Conventional Commits.

**Steps**:
1. Read git diff main...HEAD
2. Write title: `<type>(<scope>): <summary>`
3. Fill PR body: Summary, Changes (bullets), Testing, Breaking changes
4. Suggest labels (feature/fix/chore/test)
5. List files grouped by type (source/test/config/docs)

**Output**: Markdown ready for GitHub PR form.
```

### prompts/pr-review.prompt.md

```markdown
# Review Pull Request

**Context**: Thorough code review checking architecture, quality, security, performance.

**Steps**:
1. Check implementation-standards.md compliance
2. Check qa-standards.md compliance
3. Flag security concerns (unvalidated input, missing guards, exposed secrets)
4. Flag performance concerns (N+1 queries, missing pagination, blocking calls)
5. Output: BLOCKER / WARNING / SUGGESTION with file:line references

**Output**: Categorized findings with final recommendation.
```

### prompts/commit-preparation.prompt.md

```markdown
# Prepare Commit Message

**Context**: Preparing Git commit following Conventional Commits.

**Steps**:
1. Read `git diff --staged`
2. Classify type (feat/fix/refactor/test/chore/docs/perf/ci/style)
3. Identify scope (module name or area)
4. Write message: `<type>(<scope>): <description>` + optional body
5. Warn if mixing unrelated concerns, suggest splitting

**Output**: Suggested commit message + analysis + warnings.
```

---

## 3. skills/

### skills/add-nestjs-module.skill.md

```markdown
# Add NestJS Module

**Purpose**: Scaffold new NestJS domain module from scratch.

**When**: Creating new feature domain, resource type, or bounded context.

**Steps**:
1. Create folder structure (dto, interfaces)
2. Update Prisma schema with new model
3. Create DTOs (Create/Update/Response) with validation
4. Create service with PrismaService injection, CRUD methods
5. Create controller with HTTP decorators, API docs
6. Create module file with imports/providers/controllers/exports
7. Create barrel index
8. Register in AppModule
9. Run `prisma migrate dev` or `prisma db push`

**Templates**: {{MODULE_NAME}}, {{MODEL_NAME}}, {{RESOURCE_NAME}}

**Checklist**:
- [ ] Module structure created
- [ ] Prisma model added to schema.prisma
- [ ] DTOs with class-validator
- [ ] Service with PrismaService injection
- [ ] Service with error handling
- [ ] Controller delegates to service
- [ ] Module registered in AppModule
- [ ] Migration generated and applied
```

### skills/add-endpoint.skill.md

```markdown
# Add Endpoint

**Purpose**: Add new HTTP endpoint to existing controller.

**When**: Adding API operation, custom action, or specialized endpoint.

**Steps**:
1. Define request DTO with validation decorators
2. Define response DTO if custom needed
3. Implement service method with error handling
4. Add controller method with @Get/@Post/@Put/@Patch/@Delete
5. Apply guards for auth/authz
6. Apply interceptors if needed
7. Add response mapper

**Templates**: @Get/@Post/@Put/@Patch/@Delete with guards, validation, API docs

**Checklist**:
- [ ] Request DTO with validators
- [ ] Service method with types
- [ ] Controller endpoint with HTTP verb
- [ ] Guards applied if auth required
- [ ] Unit tests added
```

### skills/add-service.skill.md

```markdown
# Add Service Method

**Purpose**: Add business logic method to existing service.

**When**: Implementing new logic, helper method, or reusable operation.

**Steps**:
1. Define method signature with types
2. Implement validation logic
3. Implement database interaction (find/create/update/delete/query)
4. Add error handling (try-catch, throw HTTP exceptions)
5. Add logging if needed
6. Use transactions if atomicity required

**Patterns**: PrismaService injection, error handling, transaction management ($transaction)

**Checklist**:
- [ ] Typed parameters and return
- [ ] JSDoc with description
- [ ] Error handling
- [ ] Unit tests (happy + error paths)
```

### skills/add-unit-tests.skill.md

```markdown
# Add Unit Tests

**Purpose**: Add comprehensive unit tests to untested file.

**When**: New service/controller, improving coverage, testing new method.

**Steps**:
1. Create .spec.ts file
2. Set up mock factories (PrismaService, services, models)
3. Set up test module with mocks
4. Write happy path tests (successful execution)
5. Write error path tests (exceptions, validation)
6. Test edge cases (empty arrays, boundaries, null)

**Templates**: Mock factories, test module setup, Arrange-Act-Assert tests

**Checklist**:
- [ ] Mock factories for dependencies
- [ ] beforeEach/afterEach setup
- [ ] Happy paths covered
- [ ] Error paths covered
- [ ] 80% coverage for services
```

### skills/pre-creation-checklist.skill.md

```markdown
# Pre-Creation Checklist

**Purpose**: Check BEFORE creating new file/module/feature to avoid duplication.

**When**: Before scaffolding module, creating DTO/entity/service, implementing feature.

**Checks**:

1. **Module**: `find src/ -name "*.module.ts"` → Create new / Extend / Refactor?
2. **Prisma Model**: Check `schema.prisma` → Create / Reuse / Add relation?
3. **DTO**: `find src/ -name "*.dto.ts"` → Create / Reuse / Extend with mapped-types?
4. **Service Method**: `grep "<method>" src/*/service.ts` → Add / Reuse / Parameterize?
5. **Naming**: `grep "class <Name>" src/` → Conflicts? Choose specific name?
6. **Architecture**: Circular deps? Violates SoC? Security implications?
7. **Dependencies**: Tight coupling? Use DI? Clean dependencies?

**Template Checklist**:
```
- [ ] Module check: CREATE NEW / EXTEND / REFACTOR
- [ ] Prisma model check: CREATE / REUSE / RELATION
- [ ] DTO check: CREATE / EXTEND MAPPED-TYPES
- [ ] Service check: ADD / REUSE
- [ ] Naming check: NO CONFLICTS
- [ ] Architecture check: PASS
- [ ] Final: PROCEED / REFACTOR FIRST / USE EXISTING
```
```

### skills/pr-review.skill.md

```markdown
# PR Review

**Purpose**: Structured comprehensive PR review.

**When**: Reviewing colleague's PR, self-review, architectural review.

**Steps**:

1. **Understand Change**: Read description, check scope, review commits
2. **Architecture**: Controllers thin? Logic in services? DTOs used? No circular deps?
3. **QA**: Tests exist? Coverage adequate? Mocks isolated?
4. **Security**: Input validated? Guards applied? No exposed secrets? No SQL injection?
5. **Performance**: N+1 queries? Pagination? No blocking sync calls?
6. **Documentation**: API docs? Comments for complex logic?
7. **Breaking Changes**: Schema migration? API version bump?

**Output Template**:
```
## [BLOCKER] Issues
- file:line - description

## [WARNING] Issues
- file:line - description

## [SUGGESTION] Improvements
- file:line - description

## Final: APPROVED / APPROVED WITH COMMENTS / CHANGES REQUESTED
```

**Checklist**:
- [ ] Architecture compliance
- [ ] Test coverage/quality
- [ ] Input validation
- [ ] Auth/authz guards
- [ ] N+1 queries check
- [ ] Pagination check
- [ ] Final recommendation
```

---

**Document Version**: 1.1
**Last Updated**: 2026-04-05
**NestJS Version**: Latest stable
**ORM**: Prisma
**TypeScript**: Strict mode enabled
