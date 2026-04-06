# Security and OWASP Guidelines

This document defines mandatory secure coding standards for all code in this NestJS monolith project, based on OWASP Top 10 and industry best practices. All developers and AI assistants must follow these security-first principles.

---

## CORE SECURITY PRINCIPLES

**Primary Directive:** Ensure all code you generate, review, or refactor is secure by default. When in doubt, always choose the more secure option and explain the reasoning.

**Security-First Mindset:**
- Default to the most restrictive permissions
- Deny by default, allow by exception
- Validate all inputs, sanitize all outputs
- Never trust user-provided data

---

## A01: BROKEN ACCESS CONTROL

### 1. Principle of Least Privilege
**Rules:**
- Always default to the most restrictive permissions
- Explicitly check user rights against required permissions for specific resources
- Use NestJS Guards to enforce access control at the route level

✅ **Correct (NestJS):**
```typescript
// auth/guards/roles.guard.ts
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!requiredRoles) {
      return false; // ✅ Deny by default
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}

// Usage in controller
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  @Post('users')
  @Roles('admin') // ✅ Explicit role requirement
  async createUser(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }
}
```

❌ **Incorrect:**
```typescript
@Post('users')
async createUser(@Body() dto: CreateUserDto, @Req() req) {
  // ❌ No access control check
  return this.usersService.create(dto);
}
```

### 2. Deny by Default Pattern
All access control decisions must follow "deny by default":

✅ **Correct:**
```typescript
@Injectable()
export class ResourceGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const resourceId = request.params.id;

    // ✅ Deny if no user
    if (!user) {
      return false;
    }

    // ✅ Deny if user doesn't own resource
    if (user.id !== resourceId && !user.roles.includes('admin')) {
      return false;
    }

    return true; // Only allow if explicitly permitted
  }
}
```

### 3. Prevent Path Traversal
When handling file operations based on user input:

✅ **Correct:**
```typescript
import * as path from 'path';

@Injectable()
export class FileService {
  private readonly uploadDir = '/var/uploads';

  async getFile(filename: string): Promise<string> {
    // ✅ Sanitize filename to prevent traversal
    const sanitized = path.basename(filename);
    const fullPath = path.join(this.uploadDir, sanitized);

    // ✅ Verify path is within allowed directory
    if (!fullPath.startsWith(this.uploadDir)) {
      throw new ForbiddenException('Invalid file path');
    }

    return fullPath;
  }
}
```

❌ **Incorrect:**
```typescript
async getFile(filename: string): Promise<string> {
  // ❌ Vulnerable to path traversal: ../../etc/passwd
  return `/var/uploads/${filename}`;
}
```

---

## A02: CRYPTOGRAPHIC FAILURES

### 4. Password Hashing
Use modern, salted hashing algorithms (bcrypt or Argon2):

✅ **Correct:**
```typescript
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  private readonly SALT_ROUNDS = 12;

  async hashPassword(password: string): Promise<string> {
    // ✅ bcrypt with appropriate salt rounds
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
```

❌ **Incorrect:**
```typescript
import * as crypto from 'crypto';

// ❌ MD5 is cryptographically broken
const hash = crypto.createHash('md5').update(password).digest('hex');
```

### 5. Secure Secret Management
Never hardcode secrets. Use environment variables or secret managers:

✅ **Correct:**
```typescript
// config/database.config.ts
import { ConfigService } from '@nestjs/config';

export const getDatabaseConfig = (configService: ConfigService) => ({
  host: configService.get<string>('DATABASE_HOST'),
  password: configService.get<string>('DATABASE_PASSWORD'), // ✅ From env
  // TODO: Migrate to AWS Secrets Manager for production
});

// .env (not committed to git)
DATABASE_HOST=localhost
DATABASE_PASSWORD=secret123
```

❌ **Incorrect:**
```typescript
// ❌ Hardcoded credentials
const databaseConfig = {
  host: 'prod-db.example.com',
  password: 'SuperSecret123!',
};
```

### 6. Data in Transit Protection
Always use HTTPS and enforce it via middleware:

✅ **Correct:**
```typescript
// main.ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Enforce HTTPS in production
  if (process.env.NODE_ENV === 'production') {
    app.use((req, res, next) => {
      if (!req.secure) {
        return res.redirect(`https://${req.headers.host}${req.url}`);
      }
      next();
    });
  }

  await app.listen(3000);
}
```

### 7. Sensitive Data at Rest
Encrypt sensitive fields in database:

✅ **Correct:**
```typescript
import * as crypto from 'crypto';

@Injectable()
export class EncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly key: Buffer;

  constructor(private configService: ConfigService) {
    // ✅ Key from environment, not hardcoded
    const keyString = this.configService.get<string>('ENCRYPTION_KEY');
    this.key = Buffer.from(keyString, 'hex');
  }

  encrypt(text: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag();

    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }
}
```

---

## A03: INJECTION

### 8. SQL Injection Prevention
Always use Prisma's type-safe queries (parameterized by default):

✅ **Correct:**
```typescript
@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByTitle(title: string): Promise<Post[]> {
    // ✅ Prisma uses parameterized queries automatically
    return this.prisma.post.findMany({
      where: { title },
    });
  }

  async searchPosts(keyword: string): Promise<Post[]> {
    // ✅ Safe string matching with Prisma
    return this.prisma.post.findMany({
      where: {
        OR: [
          { title: { contains: keyword } },
          { content: { contains: keyword } },
        ],
      },
    });
  }
}
```

❌ **Incorrect:**
```typescript
async searchPosts(keyword: string): Promise<Post[]> {
  // ❌ Raw SQL vulnerable to injection
  return this.prisma.$queryRawUnsafe(
    `SELECT * FROM posts WHERE title LIKE '%${keyword}%'`
  );
}
```

**If raw SQL is absolutely necessary:**
```typescript
// ⚠️ Use $queryRaw with template literals (parameterized)
async searchPostsRaw(keyword: string): Promise<Post[]> {
  // ✅ Parameterized raw query
  return this.prisma.$queryRaw`
    SELECT * FROM posts
    WHERE title LIKE ${`%${keyword}%`}
  `;
}
```

### 9. Command Injection Prevention
Avoid executing OS commands. If required, use safe libraries:

✅ **Correct:**
```typescript
import { exec } from 'child_process';
import { promisify } from 'util';
import * as shellEscape from 'shell-escape';

const execAsync = promisify(exec);

@Injectable()
export class FileProcessingService {
  async compressFile(filename: string): Promise<void> {
    // ✅ Validate filename format
    if (!/^[a-zA-Z0-9_-]+\.[a-z]+$/.test(filename)) {
      throw new BadRequestException('Invalid filename format');
    }

    // ✅ Use parameterized command with shell-escape
    const safeFilename = shellEscape([filename]);
    await execAsync(`gzip ${safeFilename}`);
  }
}
```

❌ **Incorrect:**
```typescript
async compressFile(filename: string): Promise<void> {
  // ❌ Vulnerable to command injection: ; rm -rf /
  await execAsync(`gzip ${filename}`);
}
```

### 10. Cross-Site Scripting (XSS) Prevention
Sanitize user input when storing and rendering HTML:

✅ **Correct (NestJS + Frontend):**
```typescript
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';
import * as sanitizeHtml from 'sanitize-html';

export class CreatePostDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => sanitizeHtml(value, {
    allowedTags: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
    allowedAttributes: { 'a': ['href'] },
  }))
  content: string; // ✅ Sanitized HTML
}
```

**Frontend rendering:**
```typescript
// ✅ Use textContent for user data
element.textContent = userProvidedData;

// ❌ Avoid innerHTML with unsanitized data
element.innerHTML = userProvidedData; // Dangerous!

// ✅ If HTML needed, sanitize first with DOMPurify
import DOMPurify from 'dompurify';
element.innerHTML = DOMPurify.sanitize(userProvidedData);
```

---

## A05: SECURITY MISCONFIGURATION

### 11. Secure HTTP Headers
Set security headers via helmet middleware:

✅ **Correct:**
```typescript
// main.ts
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Apply security headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  }));

  await app.listen(3000);
}
```

### 12. Error Handling in Production
Disable verbose errors in production:

✅ **Correct:**
```typescript
// filters/http-exception.filter.ts
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status = exception instanceof HttpException
      ? exception.getStatus()
      : 500;

    const message = process.env.NODE_ENV === 'production'
      ? 'Internal server error' // ✅ Generic message in production
      : exception instanceof Error
        ? exception.message
        : 'Unknown error';

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
```

### 13. CORS Configuration
Configure CORS restrictively:

✅ **Correct:**
```typescript
// main.ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Restrictive CORS
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  await app.listen(3000);
}
```

❌ **Incorrect:**
```typescript
// ❌ Wide-open CORS
app.enableCors({
  origin: '*', // Dangerous!
  credentials: true,
});
```

---

## A06: VULNERABLE COMPONENTS

### 14. Dependency Management
Keep dependencies updated and scan for vulnerabilities:

**Rules:**
- Run `npm audit` before every deployment
- Update dependencies regularly
- Use tools like Snyk or Dependabot

```bash
# ✅ Check for vulnerabilities
npm audit

# ✅ Fix vulnerabilities automatically
npm audit fix

# ✅ Check with Snyk
npx snyk test
```

**In package.json:**
```json
{
  "scripts": {
    "prebuild": "npm audit --audit-level=high",
    "security:check": "npm audit && npx snyk test"
  }
}
```

---

## A07: IDENTIFICATION & AUTHENTICATION FAILURES

### 15. Session Management
Configure secure session cookies:

✅ **Correct:**
```typescript
// main.ts
import * as session from 'express-session';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,    // ✅ Prevents XSS access to cookie
      secure: process.env.NODE_ENV === 'production', // ✅ HTTPS only in prod
      sameSite: 'strict', // ✅ CSRF protection
      maxAge: 3600000,    // 1 hour
    },
  }));

  await app.listen(3000);
}
```

### 16. Brute Force Protection
Implement rate limiting:

✅ **Correct:**
```typescript
// main.ts
import * as rateLimit from 'express-rate-limit';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Global rate limiting
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests, please try again later',
  }));

  await app.listen(3000);
}

// ✅ Stricter rate limit for auth endpoints
@Controller('auth')
export class AuthController {
  @Post('login')
  @UseGuards(ThrottlerGuard)
  @Throttle(5, 60) // 5 attempts per minute
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
```

### 17. JWT Security
Securely implement JWT authentication:

✅ **Correct:**
```typescript
// auth/jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // ✅ Enforce expiration
      secretOrKey: configService.get<string>('JWT_SECRET'),
      algorithms: ['HS256'], // ✅ Specify allowed algorithms
    });
  }

  async validate(payload: any) {
    // ✅ Verify user still exists and is active
    const user = await this.usersService.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }
    return user;
  }
}

// auth/auth.service.ts
@Injectable()
export class AuthService {
  async login(user: User) {
    const payload = { sub: user.id, email: user.email };

    return {
      access_token: this.jwtService.sign(payload, {
        expiresIn: '1h', // ✅ Short expiration
      }),
      refresh_token: this.jwtService.sign(payload, {
        expiresIn: '7d',
      }),
    };
  }
}
```

---

## A08: SOFTWARE AND DATA INTEGRITY FAILURES

### 18. Prevent Insecure Deserialization
Validate data before processing:

✅ **Correct:**
```typescript
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

@Injectable()
export class DataService {
  async processUserData(rawData: string): Promise<User> {
    let parsed: any;

    try {
      parsed = JSON.parse(rawData); // ✅ Use JSON, not eval or pickle
    } catch {
      throw new BadRequestException('Invalid JSON');
    }

    // ✅ Transform to DTO class
    const userDto = plainToClass(CreateUserDto, parsed);

    // ✅ Validate against schema
    const errors = await validate(userDto);
    if (errors.length > 0) {
      throw new BadRequestException('Validation failed');
    }

    return this.usersService.create(userDto);
  }
}
```

❌ **Incorrect:**
```typescript
async processUserData(rawData: string): Promise<User> {
  // ❌ eval is extremely dangerous
  const userData = eval(`(${rawData})`);
  return this.usersService.create(userData);
}
```

---

## A10: SERVER-SIDE REQUEST FORGERY (SSRF)

### 19. Validate External URLs
When making requests to user-provided URLs:

✅ **Correct:**
```typescript
import { parse } from 'url';

@Injectable()
export class WebhookService {
  private readonly allowedHosts = ['api.trusted-partner.com', 'webhook.example.com'];

  async triggerWebhook(webhookUrl: string, data: any): Promise<void> {
    // ✅ Parse and validate URL
    const parsed = parse(webhookUrl);

    // ✅ Check protocol
    if (parsed.protocol !== 'https:') {
      throw new BadRequestException('Only HTTPS webhooks allowed');
    }

    // ✅ Validate against allowlist
    if (!this.allowedHosts.includes(parsed.hostname)) {
      throw new ForbiddenException('Webhook host not allowed');
    }

    // ✅ Prevent internal network access
    if (parsed.hostname === 'localhost' ||
        parsed.hostname.startsWith('127.') ||
        parsed.hostname.startsWith('192.168.') ||
        parsed.hostname.startsWith('10.')) {
      throw new ForbiddenException('Internal URLs not allowed');
    }

    await this.httpService.post(webhookUrl, data).toPromise();
  }
}
```

❌ **Incorrect:**
```typescript
async triggerWebhook(webhookUrl: string, data: any): Promise<void> {
  // ❌ No validation - vulnerable to SSRF
  await this.httpService.post(webhookUrl, data).toPromise();
}
```

---

## GENERAL SECURITY GUIDELINES

### 20. Be Explicit About Security
When suggesting security mitigations, explain the threat:

**Example:**
```typescript
// ✅ Using parameterized query to prevent SQL injection
const users = await this.prisma.user.findMany({
  where: { email },
});
```

### 21. Security Code Review
When reviewing code, explain both the fix and the risk:

**Example:**
> "This code is vulnerable to SQL injection because it concatenates user input directly into the query string. An attacker could input `admin'; DROP TABLE users; --` to execute arbitrary SQL. Use Prisma's parameterized queries instead."

### 22. Input Validation at Multiple Layers
Validate at DTO, service, and database layers:

```typescript
// Layer 1: DTO validation
export class CreateUserDto {
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
  password: string;
}

// Layer 2: Service validation
@Injectable()
export class UsersService {
  async create(dto: CreateUserDto): Promise<User> {
    // Check if email already exists
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    // Hash password before storing
    const hashedPassword = await this.authService.hashPassword(dto.password);

    return this.prisma.user.create({
      data: {
        ...dto,
        password: hashedPassword,
      },
    });
  }
}

// Layer 3: Database constraints (Prisma schema)
model User {
  id       String @id @default(uuid())
  email    String @unique // ✅ Database-level uniqueness
  password String
}
```

### 23. Logging Security Events
Log authentication and authorization events:

✅ **Correct:**
```typescript
@Injectable()
export class AuthService {
  constructor(
    private readonly logger: Logger,
    private readonly usersService: UsersService,
  ) {}

  async login(dto: LoginDto): Promise<{ access_token: string }> {
    const user = await this.usersService.findByEmail(dto.email);

    if (!user || !(await this.verifyPassword(dto.password, user.password))) {
      // ✅ Log failed login attempt
      this.logger.warn(`Failed login attempt for email: ${dto.email}`);
      throw new UnauthorizedException('Invalid credentials');
    }

    // ✅ Log successful login
    this.logger.log(`User ${user.id} logged in successfully`);

    return { access_token: await this.generateToken(user) };
  }
}
```

---

## SUMMARY CHECKLIST

Before committing code, verify security controls:

**Access Control:**
- [ ] Guards enforce authorization at route level
- [ ] Deny-by-default pattern used for all access decisions
- [ ] File paths sanitized to prevent traversal attacks

**Cryptography:**
- [ ] Passwords hashed with bcrypt or Argon2 (salt rounds ≥ 10)
- [ ] No secrets hardcoded in source code
- [ ] Secrets loaded from environment variables or secret manager
- [ ] HTTPS enforced in production
- [ ] Sensitive data encrypted at rest with AES-256

**Injection Prevention:**
- [ ] All database queries use Prisma (parameterized by default)
- [ ] No raw SQL with string concatenation
- [ ] OS commands avoided or properly escaped
- [ ] User HTML sanitized with allowlist-based sanitizer
- [ ] Frontend uses textContent or DOMPurify for user data

**Configuration:**
- [ ] Security headers configured (helmet middleware)
- [ ] CORS restricted to allowed origins only
- [ ] Verbose errors disabled in production
- [ ] Rate limiting enabled on auth endpoints
- [ ] Session cookies use httpOnly, secure, sameSite

**Dependencies:**
- [ ] npm audit run before deployment
- [ ] No high/critical vulnerabilities present
- [ ] Dependencies updated within last 3 months

**Authentication:**
- [ ] JWTs have short expiration times (≤ 1 hour)
- [ ] Session fixation prevented (regenerate session on login)
- [ ] Brute force protection via rate limiting
- [ ] Password complexity requirements enforced

**Data Integrity:**
- [ ] JSON used for deserialization (not eval/pickle)
- [ ] Class-validator used to validate deserialized data
- [ ] Input validated at DTO, service, and database layers

**SSRF Prevention:**
- [ ] External URLs validated against allowlist
- [ ] HTTPS enforced for webhooks
- [ ] Internal/private IPs blocked from URL requests

**Logging:**
- [ ] Failed login attempts logged
- [ ] Authorization failures logged
- [ ] Sensitive data (passwords, tokens) never logged

---

**Last Updated:** 2026-04-06
**Version:** 1.0
**Applies to:** All code in this NestJS monolith project
**Based on:** OWASP Top 10 2021
