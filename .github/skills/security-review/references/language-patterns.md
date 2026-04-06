# NestJS/TypeScript Vulnerability Patterns

Load this during Step 1 (Scope Resolution) for NestJS-specific patterns.

---

## NestJS Framework Patterns

### Controllers - Missing Guards
```typescript
// ❌ VULNERABLE: No authentication/authorization
@Controller('admin')
export class AdminController {
  @Delete('users/:id')  // Missing @UseGuards()
  async deleteUser(@Param('id') id: string) {
    return this.usersService.delete(id);
  }
}

// ✅ SAFE: Guards applied
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  @Delete('users/:id')
  @Roles('admin')
  async deleteUser(@Param('id') id: string) {
    return this.usersService.delete(id);
  }
}
```

### Controllers - Returning Prisma Models Directly
```typescript
// ❌ VULNERABLE: Exposing internal fields
@Get(':id')
async findOne(@Param('id') id: string): Promise<User> {
  return this.usersService.findById(id);  // May include password hash, etc.
}

// ✅ SAFE: Using response DTO
@Get(':id')
async findOne(@Param('id') id: string): Promise<UserResponseDto> {
  const user = await this.usersService.findById(id);
  return this.toResponseDto(user);  // Filters sensitive fields
}
```

### DTOs - Missing Validation
```typescript
// ❌ VULNERABLE: No validation decorators
export class CreateUserDto {
  email: string;      // Plain TypeScript, no runtime validation
  password: string;
}

// ✅ SAFE: Proper validation
export class CreateUserDto {
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
  password: string;
}
```

### Services - BOLA/IDOR
```typescript
// ❌ VULNERABLE: No ownership check
async findUserDocument(documentId: string) {
  return this.prisma.document.findUnique({
    where: { id: documentId },
  });
}

// ✅ SAFE: Verify ownership
async findUserDocument(documentId: string, userId: string) {
  return this.prisma.document.findUnique({
    where: {
      id: documentId,
      userId: userId,  // Ensures user owns the document
    },
  });
}
```

### main.ts - Missing Security Configuration
```typescript
// ❌ VULNERABLE: No security middleware
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
}

// ✅ SAFE: Security configured
import helmet from 'helmet';
import * as rateLimit from 'express-rate-limit';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security headers
  app.use(helmet());

  // CORS
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
  });

  // Rate limiting
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  }));

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  await app.listen(3000);
}
```

### Guards - Improper Implementation
```typescript
// ❌ VULNERABLE: Guard doesn't verify properly
@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    // Missing: check if user has required role
    return true;  // Always allows!
  }
}

// ✅ SAFE: Proper role verification
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!requiredRoles) {
      return false;  // Deny by default
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}
```

---

## Prisma ORM Security Patterns

### SQL Injection via Raw Queries
```typescript
// ❌ CRITICAL: SQL injection via string interpolation
async searchUsers(name: string) {
  return this.prisma.$queryRawUnsafe(
    `SELECT * FROM users WHERE name = '${name}'`
  );
}

// ❌ CRITICAL: Even with tagged template, check for interpolation
async searchUsers(name: string) {
  return this.prisma.$queryRaw`SELECT * FROM users WHERE name = ${name}`;
  // This is actually SAFE — Prisma parameterizes tagged templates
  // But $queryRawUnsafe is ALWAYS dangerous
}

// ✅ SAFE: Use Prisma's query builder
async searchUsers(name: string) {
  return this.prisma.user.findMany({
    where: { name },
  });
}

// ✅ SAFE: If raw SQL needed, use $queryRaw with tagged template
async searchUsers(name: string) {
  return this.prisma.$queryRaw`
    SELECT * FROM users WHERE name = ${name}
  `;  // Prisma automatically parameterizes
}
```

### Missing Transactions (Race Conditions)
```typescript
// ❌ VULNERABLE: Race condition (TOCTOU)
async transferFunds(fromId: string, toId: string, amount: number) {
  const fromUser = await this.prisma.user.findUnique({ where: { id: fromId } });

  if (fromUser.balance < amount) {
    throw new BadRequestException('Insufficient funds');
  }

  // Race condition: balance could change between check and update
  await this.prisma.user.update({
    where: { id: fromId },
    data: { balance: fromUser.balance - amount },
  });

  await this.prisma.user.update({
    where: { id: toId },
    data: { balance: { increment: amount } },
  });
}

// ✅ SAFE: Use Prisma transaction
async transferFunds(fromId: string, toId: string, amount: number) {
  return this.prisma.$transaction(async (tx) => {
    const fromUser = await tx.user.findUniqueOrThrow({ where: { id: fromId } });

    if (fromUser.balance < amount) {
      throw new BadRequestException('Insufficient funds');
    }

    await tx.user.update({
      where: { id: fromId },
      data: { balance: { decrement: amount } },
    });

    await tx.user.update({
      where: { id: toId },
      data: { balance: { increment: amount } },
    });
  });
}
```

---

## TypeScript / Node.js General Patterns

### Command Injection
```typescript
// ❌ VULNERABLE: User input in shell command
import { exec } from 'child_process';

async processFile(filename: string) {
  exec(`convert ${filename} output.pdf`);  // Command injection
}

// ✅ SAFE: Use array form with proper escaping
import { execFile } from 'child_process';
import * as shellEscape from 'shell-escape';

async processFile(filename: string) {
  // Validate filename format first
  if (!/^[a-zA-Z0-9_.-]+$/.test(filename)) {
    throw new BadRequestException('Invalid filename');
  }

  execFile('convert', [filename, 'output.pdf']);
}
```

### Path Traversal
```typescript
// ❌ VULNERABLE: Path traversal
@Get('files/:filename')
async getFile(@Param('filename') filename: string) {
  const filePath = `/var/uploads/${filename}`;  // ../../../etc/passwd
  return { file: fs.readFileSync(filePath) };
}

// ✅ SAFE: Sanitize path
import * as path from 'path';

@Get('files/:filename')
async getFile(@Param('filename') filename: string) {
  const sanitized = path.basename(filename);  // Remove path components
  const fullPath = path.join('/var/uploads', sanitized);

  // Verify path is within allowed directory
  if (!fullPath.startsWith('/var/uploads/')) {
    throw new ForbiddenException('Invalid file path');
  }

  return { file: fs.readFileSync(fullPath) };
}
```

### Weak Cryptography
```typescript
// ❌ VULNERABLE: MD5 for password hashing
import * as crypto from 'crypto';

async hashPassword(password: string): Promise<string> {
  return crypto.createHash('md5').update(password).digest('hex');
}

// ✅ SAFE: bcrypt for password hashing
import * as bcrypt from 'bcrypt';

async hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
}

async verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

### Weak Random Token Generation
```typescript
// ❌ VULNERABLE: Math.random() not cryptographically secure
function generateToken(): string {
  return Math.random().toString(36).substring(7);
}

// ✅ SAFE: crypto.randomBytes()
import { randomBytes } from 'crypto';

function generateToken(): string {
  return randomBytes(32).toString('hex');
}
```

---

## JWT & Authentication Patterns

### JWT Configuration
```typescript
// ❌ VULNERABLE: Hardcoded secret
JwtModule.register({
  secret: 'my-secret-key',  // Hardcoded
  signOptions: { expiresIn: '7d' },  // Too long
});

// ✅ SAFE: Secret from environment
JwtModule.registerAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    secret: config.get<string>('JWT_SECRET'),  // From environment
    signOptions: {
      expiresIn: '1h',  // Short expiration
      algorithm: 'HS256',  // Explicit algorithm
    },
  }),
});
```

### JWT Strategy Validation
```typescript
// ❌ VULNERABLE: No user validation
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  async validate(payload: any) {
    return { id: payload.sub, email: payload.email };  // Trusts JWT blindly
  }
}

// ✅ SAFE: Verify user still exists and is active
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    const user = await this.usersService.findById(payload.sub);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return user;
  }
}
```

### Session Configuration
```typescript
// ❌ VULNERABLE: Insecure session cookies
import * as session from 'express-session';

app.use(session({
  secret: 'keyboard cat',  // Weak secret
  cookie: {
    secure: false,  // Not HTTPS-only
    httpOnly: false,  // Accessible via JS (XSS risk)
  },
}));

// ✅ SAFE: Secure session configuration
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,  // Not accessible via JavaScript
    secure: process.env.NODE_ENV === 'production',  // HTTPS in prod
    sameSite: 'strict',  // CSRF protection
    maxAge: 3600000,  // 1 hour
  },
}));
```

---

## CORS Misconfiguration
```typescript
// ❌ VULNERABLE: Wide-open CORS
app.enableCors({
  origin: '*',  // Allows any origin
  credentials: true,  // Dangerous with wildcard origin
});

// ❌ VULNERABLE: Reflects any origin
app.enableCors({
  origin: (origin, callback) => callback(null, origin),  // Reflects request origin
  credentials: true,
});

// ✅ SAFE: Restrictive allowlist
app.enableCors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

---

## Exception Handling
```typescript
// ❌ VULNERABLE: Verbose errors in production
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse();

    response.status(500).json({
      error: exception.message,  // Leaks internal details
      stack: exception.stack,    // Exposes code structure
    });
  }
}

// ✅ SAFE: Hide details in production
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse();
    const status = exception instanceof HttpException ? exception.getStatus() : 500;

    const message = process.env.NODE_ENV === 'production'
      ? 'Internal server error'  // Generic in production
      : exception instanceof Error
        ? exception.message
        : 'Unknown error';

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
```

---

## SSRF Prevention
```typescript
// ❌ VULNERABLE: SSRF via user-provided URL
@Post('webhook')
async triggerWebhook(@Body() dto: WebhookDto) {
  await this.httpService.post(dto.url, dto.data).toPromise();  // SSRF
}

// ✅ SAFE: Validate URL against allowlist
import { parse } from 'url';

@Post('webhook')
async triggerWebhook(@Body() dto: WebhookDto) {
  const parsed = parse(dto.url);

  // Check protocol
  if (parsed.protocol !== 'https:') {
    throw new BadRequestException('Only HTTPS webhooks allowed');
  }

  // Allowlist check
  const allowedHosts = ['api.trusted-partner.com'];
  if (!allowedHosts.includes(parsed.hostname)) {
    throw new ForbiddenException('Webhook host not allowed');
  }

  // Block internal networks
  if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname) ||
      parsed.hostname.startsWith('192.168.') ||
      parsed.hostname.startsWith('10.')) {
    throw new ForbiddenException('Internal URLs not allowed');
  }

  await this.httpService.post(dto.url, dto.data).toPromise();
}
```

---

## Logging Sensitive Data
```typescript
// ❌ VULNERABLE: Logging sensitive data
@Post('login')
async login(@Body() dto: LoginDto) {
  this.logger.log(`Login attempt: ${JSON.stringify(dto)}`);  // Logs password!
  return this.authService.login(dto);
}

// ✅ SAFE: Sanitize logs
@Post('login')
async login(@Body() dto: LoginDto) {
  this.logger.log(`Login attempt for email: ${dto.email}`);  // Only email
  return this.authService.login(dto);
}
```

---

## Rate Limiting
```typescript
// ❌ VULNERABLE: No rate limiting on auth endpoints
@Post('login')
async login(@Body() dto: LoginDto) {
  return this.authService.login(dto);
}

// ✅ SAFE: Rate limiting applied
import { Throttle } from '@nestjs/throttler';

@Post('login')
@Throttle(5, 60)  // 5 attempts per 60 seconds
async login(@Body() dto: LoginDto) {
  return this.authService.login(dto);
}
```

---

## Summary Checklist for NestJS

**Controllers:**
- [ ] All sensitive routes have `@UseGuards()`
- [ ] Controllers return response DTOs, not Prisma models
- [ ] No business logic in controllers

**DTOs:**
- [ ] All DTOs use `class-validator` decorators
- [ ] Global ValidationPipe configured in main.ts
- [ ] `whitelist: true` and `forbidNonWhitelisted: true`

**Services:**
- [ ] Authorization checks in service methods
- [ ] Prisma queries filter by user ownership
- [ ] Transactions used for critical operations

**Guards:**
- [ ] Guards deny by default
- [ ] Proper role/permission checking
- [ ] Throw appropriate HTTP exceptions

**Prisma:**
- [ ] No `$queryRawUnsafe()` usage
- [ ] Parameterized queries only
- [ ] Transactions for race-prone operations

**Configuration (main.ts):**
- [ ] helmet() middleware
- [ ] Restrictive CORS
- [ ] Global ValidationPipe
- [ ] Global exception filter
- [ ] Rate limiting (ThrottlerModule)

**Authentication:**
- [ ] JWT secrets from environment
- [ ] Short token expiration (≤ 1 hour)
- [ ] User validation in JWT strategy
- [ ] Secure session cookies (httpOnly, secure, sameSite)

**General:**
- [ ] No hardcoded secrets
- [ ] bcrypt/argon2 for passwords
- [ ] crypto.randomBytes() for tokens
- [ ] No sensitive data in logs
- [ ] Generic errors in production
