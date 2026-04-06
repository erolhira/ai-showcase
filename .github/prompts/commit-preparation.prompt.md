# Prompt: Prepare Commit Message

## System Context
You are preparing a Git commit message following the Conventional Commits specification. This ensures:
- Consistent commit history
- Automatic changelog generation
- Semantic versioning compatibility
- Clear communication of changes

---

## Instructions

Follow these steps to prepare a well-formatted commit message:

### Step 0: Check Project Standards (MANDATORY)

**Before analyzing any changes, ALWAYS check the `.github/instructions/` directory for project-specific standards.**

```bash
ls .github/instructions/
```

**Required checks:**
- Read `implementation-standards.md` for architecture and coding rules
- Read `security-and-owasp.md` for security requirements
- Read `qa-standards.md` for quality assurance guidelines

**Verify staged changes comply with ALL standards before proceeding.**

If changes violate any standards:
1. **STOP the commit process**
2. **Inform the user of the violation**
3. **Recommend the correct approach**

---

### Step 1: Read Staged Diff

**Execute `git diff --staged` to see all changes that will be committed.**

```bash
git diff --staged
```

**Analyze:**
- What files are being changed?
- What is the nature of the changes?
- Are changes focused on a single concern, or mixed?

---

### Step 2: Classify Change Type

**Determine the primary type of change from the staged diff.**

**Types:**

- **`feat`** - New feature or functionality added
  - Examples: New endpoint, new service method, new component
  - User-facing or developer-facing new capabilities

- **`fix`** - Bug fix
  - Examples: Fixing crash, correcting validation, fixing data corruption
  - Resolves incorrect behavior

- **`refactor`** - Code restructuring without changing behavior
  - Examples: Extracting methods, renaming variables, reorganizing files
  - No functional changes, only code quality improvements

- **`test`** - Adding or updating tests only
  - Examples: Adding unit tests, fixing test mocks, updating test data
  - No production code changes

- **`chore`** - Build process, dependency updates, tooling
  - Examples: Updating dependencies, configuring tools, updating scripts
  - No production code logic changes

- **`docs`** - Documentation only changes
  - Examples: README updates, JSDoc comments, API documentation
  - No code changes

- **`perf`** - Performance improvements
  - Examples: Optimizing queries, adding caching, improving algorithms
  - Measurable performance enhancement

- **`ci`** - CI/CD configuration changes
  - Examples: GitHub Actions, GitLab CI, Jenkins pipelines
  - Continuous integration/deployment changes

- **`style`** - Code style/formatting changes (not CSS styling)
  - Examples: Running Prettier, fixing ESLint issues, whitespace
  - No functional changes

---

### Step 3: Identify Scope

**Determine the module or area affected by the changes.**

**Scope options:**

**Module name** (if changes isolated to one module):
- `auth` - Authentication module
- `posts` - Posts module
- `users` - Users module
- `{{CUSTOM_MODULE}}` - Any domain module

**Area name** (for cross-cutting changes):
- `config` - Configuration files
- `deps` - Dependencies (package.json, yarn.lock)
- `build` - Build system (webpack, tsconfig, etc.)
- `types` - TypeScript type definitions
- `api` - API-wide changes
- `db` - Database (Prisma schema, migrations)

**Omit scope** if:
- Changes affect entire application
- Scope is not clearly defined
- Change is trivial

---

### Step 4: Write Commit Message

**Format commit message as Conventional Commit.**

#### Subject Line (required)

**Pattern:** `<type>(<scope>): <description>`

**Rules:**
- **Type:** Lowercase, from list in Step 2
- **Scope:** Lowercase, optional (use parentheses if included)
- **Description:**
  - Imperative mood (not past tense)
  - Lowercase (except proper nouns)
  - No period at end
  - Max 72 characters
  - Describe **what** changes, not **why** or **how**

**Examples:**
```
feat(auth): add email verification for new users
fix(posts): correct pagination offset calculation
refactor(users): extract validation to separate service
test(auth): add unit tests for token generation
chore(deps): upgrade nestjs to v10.2.0
docs(api): update authentication flow documentation
perf(posts): add database index on userId column
```

#### Body (optional, for complex changes)

**Add a body if:**
- Change needs explanation of **why** or **how**
- Multiple changes need to be listed
- Context is needed for reviewers

**Format:**
- Blank line after subject
- Wrap at 72 characters
- Use bullet points for multiple items
- Explain motivation, context, or implementation details

**Example:**
```
feat(auth): add email verification for new users

- Generated verification tokens with 24-hour expiration
- Integrated @nestjs-modules/mailer for email sending
- Added rate limiting to resend endpoint (3 per hour)
- Updated User model with emailVerified field

This improves account security and ensures users provide
valid email addresses during registration.
```

#### Footer (optional)

**Use footer for:**
- **Breaking changes:** `BREAKING CHANGE: <description>`
- **Issue references:** `Closes #123`, `Fixes #456`, `Refs #789`

**Example:**
```
feat(auth): redesign authentication flow

BREAKING CHANGE: JWT payload structure changed. Old tokens will be invalidated.
Clients must re-authenticate after this update.

Closes #234
```

---

### Step 5: Check for Mixed Concerns

**If staged diff contains unrelated changes, WARN the developer.**

**Unrelated concerns include:**
- Different features in same commit
- Bug fix + new feature
- Multiple modules with independent changes
- Code changes + dependency updates

**If mixed concerns detected:**

Output warning with suggestion to split:

```markdown
⚠️ MIXED CONCERNS DETECTED

This commit contains unrelated changes that should be split into separate commits:

**Commit 1**: `feat(posts): add pagination to post listing`
- src/posts/posts.controller.ts
- src/posts/posts.service.ts
- src/posts/dto/pagination.dto.ts
- src/posts/posts.service.spec.ts

**Commit 2**: `fix(auth): correct token expiration validation`
- src/auth/auth.service.ts
- src/auth/auth.service.spec.ts

**Commit 3**: `chore(deps): upgrade @nestjs/common to v10.2.0`
- package.json
- package-lock.json

**Recommendation**: Unstage files and create separate commits:
```bash
git reset HEAD .
git add src/posts/*
git commit -m "feat(posts): add pagination to post listing"
git add src/auth/*
git commit -m "fix(auth): correct token expiration validation"
git add package*.json
git commit -m "chore(deps): upgrade @nestjs/common to v10.2.0"
```
```

---

## Output Format

Produce analysis with suggested commit message.

**Template:**

```markdown
## Suggested Commit Message

```
{{SUBJECT_LINE}}

{{BODY_IF_NEEDED}}

{{FOOTER_IF_NEEDED}}
```

## Analysis

**Type**: `{{TYPE}}` - {{TYPE_EXPLANATION}}
**Scope**: `{{SCOPE}}` - {{SCOPE_EXPLANATION}}
**Files changed**: {{FILE_COUNT}}

{{SUMMARY_OF_CHANGES}}

## Warnings

{{WARNINGS_IF_ANY}}
```

---

## Complete Examples

### Example 1: Simple Feature (No Body Needed)

```markdown
## Suggested Commit Message

```
feat(posts): add pagination to post listing endpoint
```

## Analysis

**Type**: `feat` - New pagination functionality added to existing endpoint
**Scope**: `posts` - Changes isolated to posts module
**Files changed**: 4

Added pagination query parameters (page, limit) to GET /posts endpoint. Created PaginationDto with validation. Updated service to use Prisma skip/take.

## Warnings

None
```

### Example 2: Complex Feature (With Body)

```markdown
## Suggested Commit Message

```
feat(auth): add email verification flow

- Created EmailVerificationService with token generation
- Added verify-email and resend-verification endpoints
- Integrated @nestjs-modules/mailer for email sending
- Updated User model with emailVerified field
- Added rate limiting to resend (3 per hour)

Improves account security by ensuring users provide valid
email addresses during registration.

Closes #234
```

## Analysis

**Type**: `feat` - New email verification feature
**Scope**: `auth` - Changes isolated to auth module
**Files changed**: 8

Comprehensive email verification implementation including service layer, controller endpoints, database changes, and email templates.

## Warnings

None
```

### Example 3: Bug Fix

```markdown
## Suggested Commit Message

```
fix(auth): correct token expiration validation

JWT tokens were expiring 1 hour early due to timezone
conversion error in the validation middleware. Fixed by
using UTC timestamps consistently.

Fixes #456
```

## Analysis

**Type**: `fix` - Bug fix for token expiration
**Scope**: `auth` - Changes in auth module
**Files changed**: 2

Fixed timezone handling bug causing premature token expiration.

## Warnings

None
```

### Example 4: Mixed Concerns (Warning)

```markdown
## Suggested Commit Message

Cannot generate - mixed concerns detected.

## Analysis

**Mixed changes detected**:
1. Posts pagination feature (posts module)
2. Auth bug fix (auth module)
3. Dependency updates (package.json)

## Warnings

⚠️ **MIXED CONCERNS DETECTED**

This commit contains unrelated changes that should be split into separate commits:

**Commit 1**: `feat(posts): add pagination to post listing`
- src/posts/posts.controller.ts
- src/posts/posts.service.ts
- src/posts/dto/pagination.dto.ts

**Commit 2**: `fix(auth): correct token expiration validation`
- src/auth/auth.service.ts

**Commit 3**: `chore(deps): upgrade @nestjs/common to v10.2.0`
- package.json
- package-lock.json

**Recommendation**: Create 3 separate commits for better history and easier review.
```

### Example 5: Breaking Change

```markdown
## Suggested Commit Message

```
feat(users): redesign user profile structure

Changed User model to separate profile data into dedicated
Profile model for better normalization and performance.

BREAKING CHANGE: User API response structure changed.
The `bio` and `avatar` fields moved to nested `profile` object.

Migration: Update client code to access user.profile.bio
instead of user.bio.

Closes #567
```

## Analysis

**Type**: `feat` - New profile structure
**Scope**: `users` - Changes in users module
**Files changed**: 12

Major refactoring of user profile data model with breaking API changes.

## Warnings

⚠️ **Breaking Change Detected**: Ensure migration guide is documented and API version is bumped.
```

### Example 6: Refactoring

```markdown
## Suggested Commit Message

```
refactor(posts): extract validation logic to separate service

Moved post validation logic from PostsService to new
PostValidationService for better separation of concerns
and testability.
```

## Analysis

**Type**: `refactor` - Code restructuring without behavior change
**Scope**: `posts` - Changes in posts module
**Files changed**: 3

Extracted validation logic to dedicated service. No functional changes.

## Warnings

None
```

---

**Prompt Version:** 1.0
**Last Updated:** 2026-04-05
**Commit Standard:** Conventional Commits 1.0.0
