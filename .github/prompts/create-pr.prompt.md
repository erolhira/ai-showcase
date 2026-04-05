# Prompt: Create Pull Request

## System Context
You are preparing a GitHub Pull Request for code review. This project follows:
- **Conventional Commits** specification
- **GitHub PR workflow** with branch-based development
- Professional PR standards with comprehensive documentation

---

## Instructions

Follow these steps to create a complete, well-documented Pull Request:

### Step 1: Read Git Diff

**Execute git diff to see all changes in this branch compared to the base branch.**

```bash
git diff main...HEAD
# OR if your base branch is different:
git diff {{BASE_BRANCH}}...HEAD
```

**Analyze:**
- What files were added, modified, or deleted?
- What is the overall scope of changes?
- Are changes focused on a single feature/fix, or mixed?

---

### Step 2: Write PR Title

**Create a title following Conventional Commits format.**

**Pattern:** `<type>(<scope>): <summary>`

**Type** (required):
- `feat` - New feature or functionality
- `fix` - Bug fix
- `refactor` - Code restructuring without behavior change
- `test` - Adding or updating tests
- `chore` - Build process, dependencies, tooling
- `docs` - Documentation only
- `perf` - Performance improvement
- `ci` - CI/CD configuration changes
- `style` - Code formatting (not CSS)

**Scope** (optional but recommended):
- Module name: `auth`, `posts`, `users`
- Area: `config`, `deps`, `build`, `types`, `api`

**Summary** (required):
- Imperative mood (not past tense)
- Lowercase (except proper nouns)
- No period at end
- Max 72 characters
- Describe **what** changes, not **why**

**Examples:**
- ✅ `feat(posts): add pagination to post listing endpoint`
- ✅ `fix(auth): correct token expiration validation`
- ✅ `refactor(users): extract user validation to separate service`
- ✅ `test(posts): add unit tests for PostsService`
- ✅ `chore(deps): upgrade nestjs to v10`
- ❌ `Added pagination` (wrong: past tense, missing type/scope)
- ❌ `Fix bug` (wrong: too vague)
- ❌ `feat: new feature` (wrong: missing scope)

---

### Step 3: Write PR Body

**Structure the PR body with these sections:**

#### Section 1: Summary
1-2 sentence overview of what this PR accomplishes and **why** it's needed.

**Template:**
```markdown
## Summary
This PR implements {{FEATURE_DESCRIPTION}} to address {{PROBLEM_OR_NEED}}. {{ADDITIONAL_CONTEXT}}.
```

**Examples:**
- "This PR implements email verification for new user registrations to ensure valid email addresses and improve account security. Users must verify their email before accessing protected resources."
- "This PR fixes a bug in token expiration validation that was causing users to be logged out prematurely. The issue was caused by incorrect timezone handling in the JWT validation middleware."

#### Section 2: Changes
Bullet list of specific changes made, grouped logically.

**Use past tense** ("Added", "Updated", "Fixed", "Removed", "Refactored").

**Template:**
```markdown
## Changes
- Added {{COMPONENT}} with {{FUNCTIONALITY}}
- Updated {{FILE}} to {{IMPROVEMENT}}
- Fixed {{BUG}} in {{LOCATION}}
- Removed {{DEPRECATED_CODE}}
- Refactored {{MODULE}} for {{REASON}}
```

**Example:**
```markdown
## Changes
- Added `EmailVerificationService` with token generation and validation
- Created `verify-email.dto.ts` and `resend-verification.dto.ts`
- Updated `AuthController` with `/verify-email` and `/resend-verification` endpoints
- Added email templates for verification emails
- Updated `User` model with `emailVerified` and `verificationToken` fields
- Integrated NestJS mailer module for sending emails
```

#### Section 3: Testing Done
Describe manual and automated testing performed.

**Include:**
- Unit tests added/updated (with coverage %)
- Integration tests added/updated
- Manual testing scenarios
- Edge cases tested

**Template:**
```markdown
## Testing Done
- Unit tests added for `{{SERVICE_NAME}}` (coverage: {{PERCENTAGE}}%)
- Integration tests for {{ENDPOINTS}}
- Manual testing: {{SCENARIO_1}}, {{SCENARIO_2}}
- Tested edge cases: {{EDGE_CASE_1}}, {{EDGE_CASE_2}}
```

**Example:**
```markdown
## Testing Done
- Unit tests added for `EmailVerificationService` (coverage: 85%)
- Unit tests added for `AuthController` verification endpoints
- Integration tests for `/auth/verify-email` and `/auth/resend-verification`
- Manual testing: verified email sending in development environment
- Tested token expiration (24 hours)
- Tested resend flow with rate limiting (max 3 per hour)
- Tested invalid/expired token handling
```

#### Section 4: Breaking Changes
List any breaking changes, or write "None".

**If breaking changes exist:**
- Explain what breaks
- Provide migration steps
- Link to migration guide if available

**Template:**
```markdown
## Breaking Changes
- {{WHAT_BREAKS}}: {{WHY_IT_BREAKS}}
  - **Migration:** {{MIGRATION_STEPS}}

OR

## Breaking Changes
None
```

**Example:**
```markdown
## Breaking Changes
- `User` model: Added required `emailVerified` field
  - **Migration:** Run `npx prisma migrate dev` to apply schema changes
  - Existing users will have `emailVerified = false` by default
  - Update user onboarding flow to handle email verification
```

---

### Step 4: Suggest Labels

**Recommend appropriate GitHub labels based on the changes.**

**Type Labels:**
- `feature` - New functionality
- `fix` - Bug fix
- `chore` - Maintenance, dependencies, tooling
- `test` - Testing improvements
- `documentation` - Docs updates
- `refactor` - Code improvements without behavior change
- `performance` - Performance improvements

**Priority Labels:**
- `priority:high` - Critical, blocking, security issues
- `priority:medium` - Important but not urgent
- `priority:low` - Nice to have, minor improvements

**Status Labels:**
- `needs-review` - Ready for review
- `work-in-progress` - Still being worked on
- `needs-testing` - Requires additional testing

**Suggested Format:**
```markdown
**Suggested Labels**: `feature`, `auth`, `needs-review`
```

---

### Step 5: List Files Changed

**Group changed files by type for easy review.**

**Categories:**
- **Source Files**: Application code in `src/`
- **Test Files**: `.spec.ts` files
- **Configuration**: Config files, environment files
- **Documentation**: `.md` files
- **Database**: Prisma schema, migrations
- **Build**: Package files, Docker, CI/CD

**Template:**
```markdown
**Files Changed**:
- **Source Files**:
  - src/{{MODULE}}/{{FILE1}}
  - src/{{MODULE}}/{{FILE2}}
- **Test Files**:
  - src/{{MODULE}}/{{TEST1}}
- **Database**:
  - prisma/schema.prisma
  - prisma/migrations/{{MIGRATION}}
```

---

## Output Format

Produce **formatted markdown** ready to paste into GitHub PR creation form.

**Complete Example:**

```markdown
**Title**: feat(auth): add email verification flow

---

## Summary
Implements email verification for new user registrations to ensure valid email addresses and improve account security. Users must verify their email within 24 hours of registration before accessing protected resources.

## Changes
- Added `EmailVerificationService` with token generation and validation logic
- Created `VerifyEmailDto` and `ResendVerificationDto` with validation
- Updated `AuthController` with `/verify-email` and `/resend-verification` endpoints
- Added email templates for verification emails using Handlebars
- Updated `User` Prisma model with `emailVerified` boolean and `verificationToken` fields
- Integrated `@nestjs-modules/mailer` for email sending
- Added rate limiting to resend endpoint (max 3 per hour per user)
- Updated user registration flow to send verification email automatically

## Testing Done
- Unit tests added for `EmailVerificationService` (coverage: 85%)
  - Token generation with UUID
  - Token validation (valid, expired, invalid)
  - Email sending integration
- Unit tests added for `AuthController` verification endpoints (coverage: 78%)
- Integration tests for `/auth/verify-email` endpoint
  - Valid token flow
  - Expired token (24 hours)
  - Invalid token
  - Already verified user
- Integration tests for `/auth/resend-verification` endpoint
  - Rate limiting (3 per hour)
  - Already verified user rejection
- Manual testing in development environment:
  - Verified email sending via Mailtrap
  - Tested verification link in email
  - Tested token expiration after 24 hours
  - Tested resend flow with rate limiting

## Breaking Changes
- `User` Prisma model: Added required `emailVerified` field (defaults to `false`)
  - **Migration:** Run `npx prisma migrate dev` to apply schema changes
  - Existing users will have `emailVerified = false` and will be prompted to verify
  - Update authentication guards to check `emailVerified` status if needed

---

**Suggested Labels**: `feature`, `auth`, `needs-review`

**Files Changed**:
- **Source Files**:
  - src/auth/services/email-verification.service.ts
  - src/auth/controllers/auth.controller.ts
  - src/auth/dto/verify-email.dto.ts
  - src/auth/dto/resend-verification.dto.ts
  - src/auth/auth.module.ts
  - src/common/templates/email-verification.hbs
- **Test Files**:
  - src/auth/services/email-verification.service.spec.ts
  - src/auth/controllers/auth.controller.spec.ts
  - test/auth/email-verification.e2e-spec.ts
- **Database**:
  - prisma/schema.prisma
  - prisma/migrations/20240405_add_email_verification/migration.sql
- **Configuration**:
  - src/config/mail.config.ts
- **Documentation**:
  - docs/authentication.md (updated with email verification flow)
```

---

## Additional Guidance

**If changes mix unrelated concerns:**
⚠️ Warn that the PR should be split into multiple PRs. Example:
```markdown
⚠️ **Warning**: This PR mixes unrelated changes:
1. Email verification feature (auth module)
2. Post pagination feature (posts module)
3. Dependency updates

**Recommendation**: Split into 3 separate PRs for easier review.
```

**If PR is very large (>15 files or >500 lines changed):**
⚠️ Suggest breaking it down:
```markdown
⚠️ **Note**: This PR contains {{FILE_COUNT}} files and {{LINE_COUNT}} lines changed.
Consider breaking into smaller PRs for easier review:
- PR 1: Database schema changes
- PR 2: Service layer implementation
- PR 3: Controller and API layer
```

**If no tests added/updated:**
⚠️ Flag missing tests:
```markdown
⚠️ **Warning**: No test files modified. Please add unit tests for new functionality.
```

---

**Prompt Version:** 1.0
**Last Updated:** 2026-04-05
**Commit Standard:** Conventional Commits
