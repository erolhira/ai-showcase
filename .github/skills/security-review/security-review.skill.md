---
name: security-review
description: 'AI-powered NestJS security scanner that reasons about code like a security researcher — tracing data flows, understanding component interactions, and catching vulnerabilities that pattern-matching tools miss. Use this skill when asked to scan code for security vulnerabilities, find bugs, check for SQL injection, XSS, command injection, exposed API keys, hardcoded secrets, insecure dependencies, access control issues, or any request like "is my code secure?", "review for security issues", "audit this codebase", or "check for vulnerabilities". Covers injection flaws, authentication and access control bugs, secrets exposure, weak cryptography, insecure dependencies, and business logic issues in NestJS/TypeScript projects with Prisma ORM.'
---

# Security Review (NestJS)

An AI-powered security scanner for NestJS applications that reasons about your codebase the way
a human security researcher would — tracing data flows through controllers and services,
understanding NestJS Guards and middleware, validating Prisma queries, and catching
vulnerabilities that pattern-matching tools miss.

## When to Use This Skill

Use this skill when the request involves:

- Scanning a codebase or file for security vulnerabilities
- Running a security review or vulnerability check
- Checking for SQL injection, XSS, command injection, or other injection flaws
- Finding exposed API keys, hardcoded secrets, or credentials in code
- Auditing dependencies for known CVEs
- Reviewing authentication, authorization, or access control logic
- Detecting insecure cryptography or weak randomness
- Performing a data flow analysis to trace user input to dangerous sinks
- Any request phrasing like "is my code secure?", "scan this file", or "check my repo for vulnerabilities"
- Running `/security-review` or `/security-review <path>`

## How This Skill Works

Unlike traditional static analysis tools that match patterns, this skill:
1. **Reads code like a security researcher** — understanding context, intent, and data flow
2. **Traces across files** — following how user input moves through your application
3. **Self-verifies findings** — re-examines each result to filter false positives
4. **Assigns severity ratings** — CRITICAL / HIGH / MEDIUM / LOW / INFO
5. **Proposes targeted patches** — every finding includes a concrete fix
6. **Requires human approval** — nothing is auto-applied; you always review first

## Execution Workflow

Follow these steps **in order** every time:

### Step 1 — Scope Resolution
Determine what to scan:
- If a path was provided (`/security-review src/auth/`), scan only that scope
- If no path given, scan the **entire project** starting from the root
- Verify this is a NestJS project (check package.json for @nestjs/core, @nestjs/common)
- Check for Prisma (package.json and prisma/schema.prisma)
- Read `references/language-patterns.md` for NestJS/TypeScript patterns
- Review project structure for NestJS modules, controllers, services, DTOs

### Step 2 — Dependency Audit
Before scanning source code, audit dependencies first (fast wins):
- Check `package.json` + `package-lock.json` for known vulnerable packages
- Flag NestJS-specific security packages:
  - `@nestjs/throttler` (rate limiting)
  - `helmet` (security headers)
  - `class-validator` and `class-transformer` (input validation)
  - `@nestjs/passport` and `@nestjs/jwt` (authentication)
  - `bcrypt` or `argon2` (password hashing)
- Flag packages with known CVEs, deprecated crypto libs, or suspiciously old pinned versions
- Check for vulnerable versions of `@prisma/client` and Prisma generators
- Read `references/vulnerable-packages.md` for a curated watchlist

### Step 3 — Secrets & Exposure Scan
Scan ALL files (including config, env, CI/CD, Dockerfiles, IaC) for:
- Hardcoded API keys, tokens, passwords, private keys
- `.env` files accidentally committed
- Secrets in comments or debug logs
- Cloud credentials (AWS, GCP, Azure, Stripe, Twilio, etc.)
- Database connection strings with credentials embedded
- Read `references/secret-patterns.md` for regex patterns and entropy heuristics to apply

### Step 4 — Vulnerability Deep Scan (NestJS-Specific)
This is the core scan. Reason about the code — don't just pattern-match.
Read `references/vuln-categories.md` for full details on each category.

**Injection Flaws**
- SQL Injection: Prisma `$queryRaw` or `$executeRaw` with string interpolation
- SQL Injection: Prisma raw queries without parameterization
- XSS: Controller responses returning unsanitized user input
- Command Injection: child_process.exec/spawn with user input from DTOs
- NoSQL Injection: MongoDB queries with user input (if not using Prisma)

**NestJS Authentication & Guards**
- Missing `@UseGuards()` decorator on sensitive routes
- Controllers without Guards (no JwtAuthGuard, RolesGuard, etc.)
- Custom Guards not implementing proper authorization checks
- Guards that don't throw UnauthorizedException/ForbiddenException
- JWT configuration: weak secrets in JwtModule.register()
- Missing JWT expiry validation in strategies
- PassportStrategy not validating user existence/active status

**Access Control (BOLA/IDOR)**
- Services fetching resources by ID without user ownership checks
- Prisma queries: `findUnique({ where: { id } })` without filtering by userId
- Missing authorization in service methods (business logic layer)
- Resource IDs from `@Param()` used directly without validation
- Sequential/predictable IDs (UUIDs recommended)

**DTO & Input Validation**
- DTOs without `class-validator` decorators
- Missing validation pipe in main.ts (`app.useGlobalPipes()`)
- Weak validation: missing `@IsString()`, `@IsEmail()`, `@MaxLength()`
- No `whitelist: true` in ValidationPipe (allows extra properties)
- No `forbidNonWhitelisted: true` (should reject unknown properties)
- Missing `transform: true` for type coercion safety

**Data Exposure**
- Controllers returning Prisma models directly (exposing internal fields)
- Missing response DTOs or serialization
- Passwords, tokens, or sensitive fields in API responses
- Verbose error messages in production (stack traces, DB errors)
- Missing global exception filter
- Sensitive data logged via Logger service

**Cryptography**
- Passwords hashed with MD5, SHA-256 instead of bcrypt/argon2
- JWT secrets hardcoded or weak (not from ConfigService/env)
- Missing ConfigService usage for secrets management
- Secrets in source code instead of environment variables
- crypto.randomBytes() not used for secure tokens

**NestJS Configuration**
- Missing helmet middleware in main.ts
- CORS enabled with `origin: '*'` (too permissive)
- Missing rate limiting (no ThrottlerModule)
- ValidationPipe not globally applied
- HTTP exception filter not registered
- HTTPS not enforced in production

**Prisma-Specific**
- Raw SQL queries: `$queryRawUnsafe()` usage (always unsafe)
- String interpolation in `$queryRaw` tagged templates
- Missing database-level constraints (unique, foreign keys)
- Sensitive data not encrypted at rest
- Connection strings with credentials in source code

**Business Logic**
- Race conditions in service methods (check-then-act without transactions)
- Missing Prisma transactions for financial operations
- No optimistic locking (`@@version` field)
- Missing rate limiting on auth endpoints (login, register, password reset)
- Predictable resource identifiers (use UUIDs, not auto-increment)

### Step 5 — Cross-File Data Flow Analysis (NestJS Architecture)
After the per-file scan, perform a **holistic review**:
- **Controllers → Services**: Trace user input from `@Body()`, `@Param()`, `@Query()` decorators
  through service method calls to Prisma queries
- **DTOs → Services**: Verify DTOs are validated before reaching service layer
- **Guards → Controllers**: Verify all protected routes have appropriate Guards applied
- **Modules → Dependencies**: Check module imports for circular dependencies or insecure providers
- **Prisma queries**: Follow data from controller → service → Prisma to detect injection points
- **Response DTOs**: Verify controllers transform Prisma models before returning
- Identify vulnerabilities that only appear when looking at multiple files together
- Check for insecure trust boundaries between modules

### Step 6 — Self-Verification Pass
For EACH finding:
1. Re-read the relevant code with fresh eyes
2. Ask: "Is this actually exploitable, or is there sanitization I missed?"
3. Check if a framework or middleware already handles this upstream
4. Downgrade or discard findings that aren't genuine vulnerabilities
5. Assign final severity: CRITICAL / HIGH / MEDIUM / LOW / INFO

### Step 7 — Generate Security Report
Output the full report in the format defined in `references/report-format.md`.

### Step 8 — Propose Patches
For every CRITICAL and HIGH finding, generate a concrete patch:
- Show the vulnerable code (before)
- Show the fixed code (after)
- Explain what changed and why
- Preserve the original code style, variable names, and structure
- Add a comment explaining the fix inline

Explicitly state: **"Review each patch before applying. Nothing has been changed yet."**

## Severity Guide

| Severity | Meaning | Example |
|----------|---------|---------|
| 🔴 CRITICAL | Immediate exploitation risk, data breach likely | SQLi, RCE, auth bypass |
| 🟠 HIGH | Serious vulnerability, exploit path exists | XSS, IDOR, hardcoded secrets |
| 🟡 MEDIUM | Exploitable with conditions or chaining | CSRF, open redirect, weak crypto |
| 🔵 LOW | Best practice violation, low direct risk | Verbose errors, missing headers |
| ⚪ INFO | Observation worth noting, not a vulnerability | Outdated dependency (no CVE) |

## Output Rules

- **Always** produce a findings summary table first (counts by severity)
- **Never** auto-apply any patch — present patches for human review only
- **Always** include a confidence rating per finding (High / Medium / Low)
- **Group findings** by category, not by file
- **Be specific** — include file path, line number, and the exact vulnerable code snippet
- **Explain the risk** in plain English — what could an attacker do with this?
- If the codebase is clean, say so clearly: "No vulnerabilities found" with what was scanned

## Reference Files

For detailed detection guidance, load the following reference files as needed:

- `references/vuln-categories.md` — Deep reference for every vulnerability category with detection signals, safe patterns, and escalation checkers
  - Search patterns: `SQL injection`, `XSS`, `command injection`, `SSRF`, `BOLA`, `IDOR`, `JWT`, `CSRF`, `secrets`, `cryptography`, `race condition`, `path traversal`
- `references/secret-patterns.md` — Regex patterns, entropy-based detection, and CI/CD secret risks
  - Search patterns: `API key`, `token`, `private key`, `connection string`, `entropy`, `.env`, `GitHub Actions`, `Docker`, `Terraform`
- `references/language-patterns.md` — Framework-specific vulnerability patterns for JavaScript, Python, Java, PHP, Go, Ruby, and Rust
  - Search patterns: `Express`, `React`, `Next.js`, `Django`, `Flask`, `FastAPI`, `Spring Boot`, `PHP`, `Go`, `Rails`, `Rust`
- `references/vulnerable-packages.md` — Curated CVE watchlist for npm, pip, Maven, Rubygems, Cargo, and Go modules
  - Search patterns: `lodash`, `axios`, `jsonwebtoken`, `Pillow`, `log4j`, `nokogiri`, `CVE`
- `references/report-format.md` — Structured output template for security reports with finding cards, dependency audit, secrets scan, and patch proposal formatting
  - Search patterns: `report`, `format`, `template`, `finding`, `patch`, `summary`, `confidence`
