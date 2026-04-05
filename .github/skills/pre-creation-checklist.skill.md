# Skill: Pre-Creation Checklist

## Purpose
Run a systematic check **BEFORE** creating any new file, module, or feature to avoid duplication, architectural violations, and wasted effort.

## When to Use
- Before scaffolding a new module
- Before creating a new DTO, Prisma model, or service
- Before implementing a new feature
- When unsure if code already exists for a use case

## Why This Matters
- **Prevents duplication** - Avoids creating redundant code
- **Saves time** - Reuses existing work instead of starting from scratch
- **Maintains consistency** - Extends existing patterns instead of creating new ones
- **Avoids conflicts** - Identifies naming collisions early

---

## Checks to Perform

### Check 1: Existing Module

**Search for existing modules:**
```bash
find src/ -name "*.module.ts" | grep -v node_modules
```

**Questions:**
- [ ] Does a module already exist for this domain?
- [ ] Is there a similar module that could be extended?
- [ ] Would this new module overlap with an existing module's responsibility?

**Decision Matrix:**

| Situation | Action |
|-----------|--------|
| No similar module exists | ✅ CREATE NEW MODULE |
| Similar module exists and fits responsibility | ❌ EXTEND EXISTING MODULE |
| Existing module is too broad | ⚠️ REFACTOR FIRST, then decide |

**Example:**
```bash
# Want to create "notifications" module
$ find src/ -name "*.module.ts"
src/users/users.module.ts
src/auth/auth.module.ts
src/posts/posts.module.ts
# No notifications module → ✅ CREATE NEW
```

---

### Check 2: Existing Prisma Model

**Check Prisma schema:**
```bash
grep "^model " prisma/schema.prisma
```

**Questions:**
- [ ] Does a model already exist for this data structure?
- [ ] Is there a similar model that could be reused or extended?
- [ ] Would this model duplicate fields from an existing model?
- [ ] Could this be a relation instead of a new model?

**Decision Matrix:**

| Situation | Action |
|-----------|--------|
| No similar model exists | ✅ CREATE NEW MODEL |
| Exact model already exists | ❌ REUSE EXISTING MODEL |
| Model represents relationship | 🔄 ADD RELATION FIELD |
| Multiple models share fields | 🏗️ CONSIDER INHERITANCE/COMPOSITION |

**Example:**
```prisma
# Want to create "Notification" model
# Check schema.prisma:
model User { ... }
model Post { ... }
# No Notification → ✅ CREATE NEW MODEL
```

---

### Check 3: Existing DTO

**Search for similar DTOs:**
```bash
find src/ -name "*.dto.ts" | xargs grep -l "{{SIMILAR_NAME}}"
```

**Questions:**
- [ ] Does a DTO already exist with the same fields?
- [ ] Is there a similar DTO that could be reused?
- [ ] Can `PartialType`, `PickType`, or `OmitType` be used?
- [ ] Are validation rules identical to an existing DTO?

**Decision Matrix:**

| Situation | Action |
|-----------|--------|
| No similar DTO exists | ✅ CREATE NEW DTO |
| Exact DTO exists | ❌ REUSE EXISTING |
| Similar DTO exists | 🔄 EXTEND WITH MAPPED-TYPES |
| Multiple DTOs share fields | 📦 CREATE BASE DTO |

**Mapped-Types Examples:**
```typescript
// Instead of duplicating, use mapped types:

// Partial update DTO
export class UpdatePostDto extends PartialType(CreatePostDto) {}

// Pick specific fields
export class PostTitleDto extends PickType(CreatePostDto, ['title'] as const) {}

// Omit sensitive fields
export class PublicUserDto extends OmitType(UserDto, ['password'] as const) {}

// Combine DTOs
export class ExtendedPostDto extends IntersectionType(CreatePostDto, AuditDto) {}
```

---

### Check 4: Existing Service Method

**Search service files:**
```bash
grep -n "async.*{{METHOD_NAME}}" src/{{MODULE_NAME}}/*.service.ts
```

**Questions:**
- [ ] Does this method already exist?
- [ ] Is there a similar method that could be parameterized?
- [ ] Would this method violate single responsibility?
- [ ] Should this be in a separate service?

**Decision Matrix:**

| Situation | Action |
|-----------|--------|
| Method doesn't exist, fits service | ✅ ADD NEW METHOD |
| Method already exists | ❌ REUSE EXISTING |
| Similar method exists | 🔧 REFACTOR TO PARAMETERIZE |
| Different responsibility | 🏗️ CREATE SEPARATE SERVICE |

**Example:**
```typescript
// Instead of:
async findPublishedPosts() { ... }
async findUnpublishedPosts() { ... }

// Parameterize:
async findPosts(published?: boolean) { ... }
```

---

### Check 5: Naming Conflicts

**Check for class name conflicts:**
```bash
grep -r "class {{CLASS_NAME}}" src/ --include="*.ts"
```

**Check for file name conflicts:**
```bash
find src/ -name "{{FILE_NAME}}.ts"
```

**Questions:**
- [ ] Is this class name already used?
- [ ] Is this file name already used?
- [ ] Would this create ambiguous imports?

**Decision Matrix:**

| Situation | Action |
|-----------|--------|
| No conflicts | ✅ USE THIS NAME |
| Name used elsewhere | 🔄 CHOOSE MORE SPECIFIC NAME |
| Generic name in different modules | 📛 ADD MODULE PREFIX |

**Example:**
```typescript
// Conflict: Both modules have "Service"
auth/auth.service.ts → AuthService
users/users.service.ts → UsersService
// ✅ No conflict due to module prefix

// Conflict: Generic "Helper" in multiple modules
utils/helper.ts → StringHelper
validators/helper.ts → ValidationHelper
// ✅ Specific names prevent conflict
```

---

### Check 6: Architecture Concerns

**Questions:**
- [ ] Does this create circular dependencies?
- [ ] Does this violate separation of concerns?
- [ ] Does this expose internal implementation?
- [ ] Would this require database schema changes?
- [ ] Does this break existing API contracts?
- [ ] Are there security implications?

**Red Flags:**
- 🚨 Controller imports another controller
- 🚨 Service imports a controller
- 🚨 Circular module imports
- 🚨 Business logic in DTO or controller
- 🚨 Prisma model returned from controller
- 🚨 Hardcoded credentials or secrets

---

### Check 7: Dependencies and Coupling

**Questions:**
- [ ] What modules will this depend on?
- [ ] What modules will depend on this?
- [ ] Does this create tight coupling?
- [ ] Can dependencies be injected?

**Dependency Graph Example:**
```
✅ Good:
AuthModule → UsersModule
PostsModule → UsersModule
(No circular dependencies)

❌ Bad:
AuthModule → UsersModule → AuthModule
(Circular dependency!)
```

---

## Pre-Creation Checklist Template

Copy and fill out before creating new code:

```markdown
# Pre-Creation Checklist: {{FEATURE_NAME}}

## 1. Module Check
**Search command:** `find src/ -name "*.module.ts" | grep {{DOMAIN}}`
**Result:** [ ] Exists / [ ] Does not exist
**Module name:** _______________
**Decision:** [ ] CREATE NEW / [ ] EXTEND EXISTING / [ ] REFACTOR

## 2. Prisma Model Check
**Search command:** `grep "^model {{MODEL_NAME}}" prisma/schema.prisma`
**Result:** [ ] Exists / [ ] Does not exist
**Model name:** _______________
**Decision:** [ ] CREATE NEW / [ ] REUSE / [ ] ADD RELATION / [ ] REFACTOR

## 3. DTO Check
**Search command:** `find src/ -name "*{{RESOURCE}}*.dto.ts"`
**Result:** [ ] Exists / [ ] Does not exist
**DTO name:** _______________
**Decision:** [ ] CREATE NEW / [ ] REUSE / [ ] EXTEND MAPPED-TYPES / [ ] CREATE BASE

## 4. Service Method Check
**Search command:** `grep "async.*{{METHOD}}" src/{{MODULE}}/*.service.ts`
**Result:** [ ] Exists / [ ] Does not exist
**Method name:** _______________
**Decision:** [ ] ADD NEW / [ ] REUSE / [ ] PARAMETERIZE / [ ] SEPARATE SERVICE

## 5. Naming Check
**Class name:** _______________
**File name:** _______________
**Conflicts found:** [ ] YES / [ ] NO
**Decision:** [ ] USE AS-IS / [ ] MAKE MORE SPECIFIC

## 6. Architecture Check
- [ ] No circular dependencies
- [ ] Follows separation of concerns
- [ ] No internal details exposed
- [ ] Database schema changes documented: [ ] YES / [ ] NO / [ ] N/A
- [ ] API contract impact: [ ] BREAKING / [ ] NON-BREAKING / [ ] NONE
- [ ] Security reviewed: [ ] YES / [ ] NO / [ ] N/A

## 7. Dependency Check
**Dependencies needed:** _______________
**Dependents:** _______________
- [ ] Dependencies are loosely coupled
- [ ] Using dependency injection
- [ ] No circular dependencies

## Final Decision
[ ] PROCEED WITH CREATION
[ ] REFACTOR FIRST
[ ] USE EXISTING CODE
[ ] NEEDS DESIGN REVIEW

## Notes
_Additional context or decisions:_


```

---

## Usage Example

**Scenario:** Want to add "email notifications" feature

```markdown
# Pre-Creation Checklist: Email Notifications

## 1. Module Check
**Search command:** `find src/ -name "*.module.ts" | grep notif`
**Result:** [x] Does not exist
**Module name:** N/A
**Decision:** [x] CREATE NEW (NotificationsModule)

## 2. Prisma Model Check
**Search command:** `grep "^model Notification" prisma/schema.prisma`
**Result:** [x] Does not exist
**Model name:** N/A
**Decision:** [x] CREATE NEW (Notification model)

## 3. DTO Check
**Search command:** `find src/ -name "*notification*.dto.ts"`
**Result:** [x] Does not exist
**DTO name:** N/A
**Decision:** [x] CREATE NEW (CreateNotificationDto, etc.)

## 4. Service Method Check
**Search command:** `grep "async.*sendEmail" src/*/service.ts`
**Result:** [ ] Exists (found in auth/email.service.ts)
**Method name:** sendEmail
**Decision:** [x] REUSE existing EmailService for sending

## 5. Naming Check
**Class name:** NotificationsModule, NotificationsService
**File name:** notifications.module.ts, notifications.service.ts
**Conflicts found:** [ ] NO
**Decision:** [x] USE AS-IS

## 6. Architecture Check
- [x] No circular dependencies (will depend on UsersModule only)
- [x] Follows separation of concerns
- [x] No internal details exposed
- [x] Database schema changes documented: YES (Notification table)
- [x] API contract impact: NON-BREAKING (new endpoints only)
- [x] Security reviewed: YES (user can only see their own notifications)

## 7. Dependency Check
**Dependencies needed:** UsersModule (to link notifications to users), EmailService (to send emails)
**Dependents:** None initially
- [x] Dependencies are loosely coupled
- [x] Using dependency injection
- [x] No circular dependencies

## Final Decision
[x] PROCEED WITH CREATION

## Notes
- Will create new NotificationsModule
- Will inject existing EmailService for email sending
- Will add Notification Prisma model
- Migration needed for notifications table
```

**Result:** ✅ Safe to proceed with clear plan

---

## Checklist

- [ ] Ran all 7 checks before starting
- [ ] Filled out pre-creation checklist template
- [ ] Verified no duplicate modules
- [ ] Verified no duplicate Prisma models
- [ ] Verified no duplicate DTOs (or identified mapped-type opportunities)
- [ ] Verified no duplicate service methods
- [ ] Verified no naming conflicts
- [ ] Verified no architectural violations
- [ ] Verified no circular dependencies
- [ ] Documented decision (CREATE/EXTEND/REUSE/REFACTOR)
- [ ] Obtained approval if unclear or requires refactoring

---

**Skill Version:** 1.0
**Last Updated:** 2026-04-05
