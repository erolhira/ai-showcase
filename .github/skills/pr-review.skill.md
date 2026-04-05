# Skill: PR Review

## Purpose
Perform a structured, comprehensive Pull Request review checking architecture compliance, code quality, test coverage, security vulnerabilities, and performance issues.

## When to Use
- Reviewing a colleague's Pull Request before approval
- Self-reviewing your own PR before requesting review
- Performing architectural review for significant changes

## Prerequisites
- PR is created and ready for review
- You have access to the PR diff and description

---

## Step-by-Step Execution

### Step 1: Understand the Change

**Read PR description and linked issues:**
- What is the purpose of this PR?
- What problem does it solve?
- Is the scope appropriate?

**Review commit history:**
```bash
git log --oneline main..{{PR_BRANCH}}
```

**Check full diff:**
```bash
git diff main...{{PR_BRANCH}}
```

**Initial Assessment Checklist:**
- [ ] PR has clear description
- [ ] PR is focused on single feature/fix
- [ ] Commits follow Conventional Commits
- [ ] No unrelated changes mixed in

---

### Step 2: Architecture Compliance Review

**Check against `instructions/implementation-standards.md`**

#### Module Structure (BLOCKERS)
- [ ] **[BLOCKER]** Business logic in controller
- [ ] **[BLOCKER]** Controller accessing PrismaService directly
- [ ] **[BLOCKER]** Prisma model returned from controller
- [ ] **[BLOCKER]** Circular dependency between modules

**Example findings:**
```markdown
- `src/posts/posts.controller.ts:45` - **[BLOCKER]** Validation logic in controller, move to PostsService
- `src/users/users.controller.ts:23` - **[BLOCKER]** Returning Prisma User model directly, use UserResponseDto
```

#### Naming Conventions (WARNINGS)
- [ ] **[WARNING]** Files not in kebab-case
- [ ] **[WARNING]** Classes not in PascalCase
- [ ] **[WARNING]** DTOs not following `<Action><Resource>Dto`

#### Error Handling (BLOCKERS/WARNINGS)
- [ ] **[BLOCKER]** Plain `Error` thrown instead of HTTP exception
- [ ] **[WARNING]** Floating promises (not awaited)

#### Code Style (BLOCKERS/WARNINGS)
- [ ] **[BLOCKER]** `any` type used
- [ ] **[WARNING]** Dependencies not marked `readonly`
- [ ] **[WARNING]** Magic strings/numbers

---

### Step 3: QA Standards Review

**Check against `instructions/qa-standards.md`**

#### Test Coverage (BLOCKERS)
- [ ] **[BLOCKER]** New service methods have no tests
- [ ] **[BLOCKER]** New controller endpoints have no tests
- [ ] **[WARNING]** Coverage below 80% for services
- [ ] **[WARNING]** Only happy paths tested

#### Test Quality (BLOCKERS/WARNINGS)
- [ ] **[BLOCKER]** Tests using real PrismaService
- [ ] **[BLOCKER]** Logic in tests (if/else, loops)
- [ ] **[WARNING]** Test names don't follow pattern
- [ ] **[WARNING]** Missing beforeEach/afterEach

---

### Step 4: Security Review

#### Input Validation (BLOCKERS)
- [ ] **[BLOCKER]** Missing DTO validation decorators
- [ ] **[BLOCKER]** Query parameters not validated
- [ ] **[WARNING]** Weak validation (no max length)

**Example:**
```markdown
- `src/auth/dto/login.dto.ts:5` - **[BLOCKER]** Missing @IsEmail() and @IsNotEmpty() on email field
```

#### Authentication & Authorization (BLOCKERS)
- [ ] **[BLOCKER]** Protected endpoint missing guards
- [ ] **[BLOCKER]** Missing role/permission checks
- [ ] **[BLOCKER]** User can access others' data

**Example:**
```markdown
- `src/posts/posts.controller.ts:67` - **[BLOCKER]** DELETE endpoint missing @UseGuards(JwtAuthGuard)
```

#### Data Exposure (BLOCKERS)
- [ ] **[BLOCKER]** Hardcoded secrets/API keys
- [ ] **[BLOCKER]** Passwords/tokens logged
- [ ] **[BLOCKER]** Sensitive fields exposed

**Example:**
```markdown
- `src/config/db.config.ts:12` - **[BLOCKER]** Database password hardcoded, use environment variable
```

#### Query Safety (BLOCKERS)
- [ ] **[BLOCKER]** Raw SQL with unsanitized input
- [ ] **[WARNING]** Dynamic queries without params

---

### Step 5: Performance Review

#### Database Queries (BLOCKERS/WARNINGS)
- [ ] **[BLOCKER]** N+1 query problem
- [ ] **[WARNING]** Missing pagination on lists
- [ ] **[WARNING]** Loading all records without limit
- [ ] **[WARNING]** Missing database indexes

**Example:**
```markdown
- `src/posts/posts.service.ts:45` - **[BLOCKER]** N+1 query: add `include: { author: true }` to findMany
- `src/posts/posts.controller.ts:23` - **[WARNING]** GET /posts missing pagination (will load all posts)
```

#### Async Operations (BLOCKERS/WARNINGS)
- [ ] **[BLOCKER]** Sync blocking operation in async handler
- [ ] **[WARNING]** Sequential async that could be parallel

**Example:**
```markdown
- `src/uploads/service.ts:34` - **[BLOCKER]** Using fs.readFileSync in async method, use fs.promises.readFile
```

#### Memory & Resources (WARNINGS)
- [ ] **[WARNING]** Event listeners not cleaned up
- [ ] **[WARNING]** Large file without streaming

---

### Step 6: Documentation Review

**Check API Documentation:**
- [ ] **[WARNING]** Missing `@ApiOperation()` on endpoints
- [ ] **[WARNING]** Missing `@ApiResponse()` decorators
- [ ] **[WARNING]** Missing `@ApiProperty()` on DTOs

**Check Code Documentation:**
- [ ] **[WARNING]** Complex logic without comments
- [ ] **[SUGGESTION]** Missing JSDoc on public methods

---

### Step 7: Breaking Changes Review

**Check for Breaking Changes:**
- [ ] **[BLOCKER]** API change without version bump
- [ ] **[BLOCKER]** Schema change without migration
- [ ] **[WARNING]** Removed field without deprecation

**Example:**
```markdown
- `prisma/schema.prisma:45` - **[BLOCKER]** Removed User.username without migration path
```

---

## Output Template

```markdown
# Code Review: {{PR_TITLE}}

## Summary
{{1-2_SENTENCE_OVERVIEW}}

---

## [BLOCKER] Issues

{{MUST_FIX_BEFORE_MERGE}}

- `{{file}}:{{line}}` - {{description}}

---

## [WARNING] Issues

{{SHOULD_FIX}}

- `{{file}}:{{line}}` - {{description}}

---

## [SUGGESTION] Improvements

{{NICE_TO_HAVE}}

- `{{file}}:{{line}}` - {{description}}

---

## Positive Highlights

- ✅ {{what_was_done_well}}

---

## Assessments

**Security:**
- Input validation: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / ❌ FAIL
- Authentication: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / ❌ FAIL / N/A
- Data exposure: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / ❌ FAIL

**Performance:**
- Queries optimized: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / N/A
- Pagination: ✅ PASS / ⚠️ MISSING / N/A
- No blocking ops: ✅ PASS / ⚠️ NEEDS IMPROVEMENT / N/A

**Testing:**
- Tests present: ✅ YES / ❌ NO
- Coverage: ✅ YES ({{%}}) / ❌ NO ({{%}})
- Error paths: ✅ YES / ⚠️ PARTIAL / ❌ NO

---

## Final Recommendation

**{{APPROVED / APPROVED WITH COMMENTS / CHANGES REQUESTED}}**

{{JUSTIFICATION}}

---

## Next Steps

{{ACTION_ITEMS_FOR_AUTHOR}}
```

---

## Complete Example

```markdown
# Code Review: feat(posts): add pagination to post listing

## Summary
Adds pagination support to GET /posts endpoint with query parameters. Includes PaginationDto, service updates, and comprehensive tests.

---

## [BLOCKER] Issues

None

---

## [WARNING] Issues

- `prisma/schema.prisma:12` - Missing index on Post.userId. Add `@@index([userId])` for query performance
- `src/posts/dto/pagination.dto.ts:8` - Missing @Max(100) on limit field. Users could request limit=1000000

---

## [SUGGESTION] Improvements

- `src/posts/posts.controller.ts:23` - Add @ApiQuery decorators for pagination params documentation
- `src/posts/posts.service.spec.ts:78` - Add edge case test for pagination beyond total records

---

## Positive Highlights

- ✅ Excellent test coverage (92% for service)
- ✅ Clean separation of concerns (DTO → Service → Controller)
- ✅ Proper use of Prisma skip/take for pagination
- ✅ Default values for pagination (page=1, limit=10)
- ✅ Response DTOs used correctly

---

## Assessments

**Security:**
- Input validation: ⚠️ NEEDS IMPROVEMENT (add max limit)
- Authentication: N/A (public endpoint)
- Data exposure: ✅ PASS (using DTOs)

**Performance:**
- Queries optimized: ⚠️ NEEDS IMPROVEMENT (missing index)
- Pagination: ✅ PASS
- No blocking ops: ✅ PASS

**Testing:**
- Tests present: ✅ YES
- Coverage: ✅ YES (92%)
- Error paths: ✅ YES

---

## Final Recommendation

**APPROVED WITH COMMENTS**

Great work! Code is clean and well-tested. Please address the two warnings before merging:
1. Add database index on Post.userId
2. Add @Max(100) validation to limit

Suggestions are optional but recommended.

---

## Next Steps

1. Add `@@index([userId])` to Post model in schema.prisma
2. Run `npx prisma migrate dev --name add_post_userid_index`
3. Add `@Max(100)` to PaginationDto.limit
4. (Optional) Add @ApiQuery decorators
5. Merge after warnings addressed
```

---

## Review Checklist

Use this while reviewing:

**Understanding:**
- [ ] Read PR description and issue
- [ ] Reviewed git diff
- [ ] Checked commit history

**Architecture:**
- [ ] Controllers have no business logic
- [ ] Services handle all business logic
- [ ] DTOs use class-validator
- [ ] Prisma models not exposed
- [ ] No circular dependencies
- [ ] Naming conventions followed

**Quality:**
- [ ] No `any` types
- [ ] All promises awaited
- [ ] Error handling proper
- [ ] Dependencies readonly

**Testing:**
- [ ] Tests exist for new code
- [ ] Happy and error paths covered
- [ ] Mocks used properly
- [ ] Coverage adequate

**Security:**
- [ ] Input validated
- [ ] Guards applied
- [ ] No secrets exposed
- [ ] No SQL injection risk

**Performance:**
- [ ] No N+1 queries
- [ ] Pagination on lists
- [ ] No blocking operations
- [ ] Indexes on queried fields

**Documentation:**
- [ ] API docs complete
- [ ] Complex logic commented
- [ ] Breaking changes noted

**Final:**
- [ ] Left constructive feedback
- [ ] Highlighted positives
- [ ] Provided clear next steps
- [ ] Made recommendation

---

**Skill Version:** 1.0
**Last Updated:** 2026-04-05
