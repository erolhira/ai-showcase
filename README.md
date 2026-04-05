# NestJS Showcase API

A production-ready REST API built with NestJS, TypeScript, Prisma ORM, and PostgreSQL. This project demonstrates best practices for building scalable, secure, and maintainable backend applications with comprehensive authentication, role-based access control, and GitHub Copilot optimization.

## 🚀 Features

- **JWT Authentication**: Secure user registration and login with JSON Web Tokens
- **Role-Based Access Control (RBAC)**: Admin and User roles with fine-grained permissions
- **Prisma ORM**: Type-safe database access with PostgreSQL
- **Comprehensive Validation**: Request validation using class-validator with detailed error messages
- **Global Error Handling**: Consistent error responses with proper HTTP status codes
- **API Documentation**: Auto-generated OpenAPI/Swagger documentation
- **Rate Limiting**: Built-in request throttling to prevent abuse
- **Security Best Practices**: Helmet, CORS, password hashing with bcrypt
- **Logging & Monitoring**: Request logging with response times
- **Testing**: Unit tests and E2E tests with 80%+ coverage target
- **GitHub Copilot Optimized**: Rich JSDoc comments and explicit types for better AI assistance

## 📋 Prerequisites

- Node.js 20+
- PostgreSQL 14+
- npm or yarn

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| NestJS 10+ | Progressive Node.js framework |
| TypeScript 5+ | Type-safe JavaScript with strict mode |
| Prisma 5+ | Next-generation ORM for PostgreSQL |
| Passport.js | Authentication middleware |
| JWT | JSON Web Token authentication |
| class-validator | DTO validation |
| @nestjs/swagger | OpenAPI documentation |
| bcrypt | Password hashing |
| Helmet | Security headers |
| Jest | Testing framework |
| Supertest | HTTP assertions for E2E tests |

## 📦 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd ai-showcase
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example environment file and update with your configuration:

```bash
cp .env.example .env
```

Required environment variables:
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT signing (use a strong random string)
- `JWT_EXPIRES_IN`: Token expiration time (e.g., '1d', '7d')
- `PORT`: Application port (default: 3000)
- `NODE_ENV`: Environment (development/production/test)
- `CORS_ORIGINS`: Comma-separated allowed origins

### 4. Set up the database

```bash
# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed the database with sample data
npm run prisma:seed
```

### 5. Run the application

```bash
# Development mode with hot reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000` (or your configured PORT).

Swagger documentation: `http://localhost:3000/api`

## 🧪 Running Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📚 API Endpoints

### Authentication (Public)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Login with credentials | No |

### Users (Protected)

| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| GET | `/users` | List all users | Yes | ADMIN |
| GET | `/users/:id` | Get user by ID | Yes | ADMIN or own profile |
| POST | `/users` | Create a new user | Yes | ADMIN |
| PATCH | `/users/:id` | Update user | Yes | Own profile only |
| DELETE | `/users/:id` | Delete user | Yes | ADMIN |

### Posts (Mixed)

| Method | Endpoint | Description | Auth | Notes |
|--------|----------|-------------|------|-------|
| GET | `/posts` | List all posts | No | Public sees only published |
| GET | `/posts/:id` | Get post by ID | No | Public sees only published |
| POST | `/posts` | Create a post | Yes | Authenticated users |
| PATCH | `/posts/:id` | Update post | Yes | Author or ADMIN |
| DELETE | `/posts/:id` | Delete post | Yes | Author or ADMIN |

#### Query Parameters for `/posts`

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `published`: Filter by publication status (true/false)

## 🔐 Authentication Flow

### Registration

1. User sends POST request to `/auth/register` with email, password, and name
2. System validates input (email format, password strength)
3. Password is hashed with bcrypt (10 salt rounds)
4. User record is created in database with USER role
5. JWT token is generated and returned

### Login

1. User sends POST request to `/auth/login` with email and password
2. System looks up user by email
3. Password is verified against stored hash
4. JWT token is generated with payload: `{ sub: userId, email, role }`
5. Token is returned to client

### Using Protected Endpoints

Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 🧑‍💻 Sample Data

After running `npm run prisma:seed`, the following test accounts are available:

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | Admin123! | ADMIN |
| user@example.com | User123! | USER |

## 📁 Project Structure

```
src/
├── main.ts                     # Application entry point
├── app.module.ts               # Root module
├── config/                     # Configuration modules
│   ├── app.config.ts           # Application settings
│   ├── database.config.ts      # Database configuration
│   └── jwt.config.ts           # JWT settings
├── common/                     # Shared utilities
│   ├── decorators/             # Custom decorators
│   ├── filters/                # Exception filters
│   ├── guards/                 # Authentication & authorization guards
│   ├── interceptors/           # Response transformation & logging
│   └── pipes/                  # Custom validation pipes
├── modules/                    # Feature modules
│   ├── auth/                   # Authentication module
│   ├── users/                  # User management module
│   └── posts/                  # Blog posts module
└── prisma/                     # Prisma service & module
```

## 🔧 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run start:dev` | Start development server with hot reload |
| `npm run start:prod` | Start production server |
| `npm run build` | Build for production |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run test:cov` | Run tests with coverage report |
| `npm run lint` | Lint code with ESLint |
| `npm run format` | Format code with Prettier |
| `npm run prisma:migrate` | Run database migrations |
| `npm run prisma:seed` | Seed database with sample data |
| `npm run prisma:studio` | Open Prisma Studio GUI |
| `npm run prisma:generate` | Generate Prisma Client |

## 🤖 GitHub Copilot Integration

This project is optimized for GitHub Copilot with:

- **Rich JSDoc comments**: Every class, method, and DTO field is documented
- **Explicit types**: No `any` types, all return types specified
- **Descriptive naming**: Self-documenting variable and method names
- **Consistent patterns**: Predictable structure across modules
- **Workspace instructions**: See `.github/copilot-instructions.md` for detailed conventions

### Tips for Using GitHub Copilot

1. **Read the JSDoc**: Comments provide context for better suggestions
2. **Follow conventions**: Match existing patterns for consistent code
3. **Use descriptive names**: Help Copilot understand your intent
4. **Leverage autocomplete**: Start typing method signatures and let Copilot complete
5. **Review suggestions**: Always verify generated code meets requirements

## 🛡️ Security Features

- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT token authentication with configurable expiration
- ✅ Role-based access control (RBAC)
- ✅ Global input validation with whitelist mode
- ✅ Helmet middleware for security headers
- ✅ CORS configuration
- ✅ Rate limiting (10 requests per minute default)
- ✅ Sensitive data exclusion (passwordHash never exposed)
- ✅ Prisma error handling (prevents data leakage)

## 🔍 Code Quality

- ✅ TypeScript strict mode enabled
- ✅ ESLint with recommended rules
- ✅ Prettier for consistent formatting
- ✅ Jest tests with 80% coverage threshold
- ✅ No `any` types allowed
- ✅ Explicit return types required

## 📝 Environment Configuration

All environment variables are validated on startup using Joi. Required variables:

```env
# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=1d

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:4200

# Rate Limiting
THROTTLE_TTL=60000
THROTTLE_LIMIT=10
```

## 🚦 Error Handling

All errors return a consistent format:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/auth/register"
}
```

Common HTTP status codes:
- `200` OK
- `201` Created
- `400` Bad Request (validation errors)
- `401` Unauthorized (authentication required)
- `403` Forbidden (insufficient permissions)
- `404` Not Found
- `409` Conflict (duplicate resource)
- `429` Too Many Requests (rate limit exceeded)
- `500` Internal Server Error

## 📊 Response Format

All successful responses are wrapped in a standard format:

```json
{
  "data": { ... },
  "statusCode": 200,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## 🤝 Contributing

1. Follow the existing code style and conventions
2. Write comprehensive JSDoc comments
3. Add unit tests for new features
4. Ensure E2E tests pass
5. Maintain 80%+ test coverage
6. Run linting and formatting before committing

## 📄 License

MIT

## 🙏 Acknowledgments

Built with NestJS - A progressive Node.js framework for building efficient, reliable and scalable server-side applications.
