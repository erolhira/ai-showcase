import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request, { Response } from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

/**
 * End-to-end tests for authentication endpoints
 * Tests the complete request/response cycle for registration and login
 */
describe('Authentication (e2e)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply the same global pipes as in main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    prismaService = app.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await prismaService.$disconnect();
    await app.close();
  });

  describe('POST /auth/register', () => {
    const testEmail = `test-${Date.now()}@example.com`;

    it('should register a new user successfully', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: testEmail,
          password: 'TestPassword123!',
          name: 'Test User',
        })
        .expect(201)
        .expect((res: Response) => {
          expect(res.body.data).toHaveProperty('accessToken');
          expect(typeof res.body.data.accessToken).toBe('string');
        });
    });

    it('should fail with invalid email format', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'invalid-email',
          password: 'TestPassword123!',
          name: 'Test User',
        })
        .expect(400)
        .expect((res: Response) => {
          expect(res.body.message).toContain('email');
        });
    });

    it('should fail with weak password', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'newuser@example.com',
          password: 'weak',
          name: 'Test User',
        })
        .expect(400)
        .expect((res: Response) => {
          expect(res.body.message).toBeDefined();
        });
    });

    it('should fail with duplicate email', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: testEmail,
          password: 'TestPassword123!',
          name: 'Duplicate User',
        })
        .expect(409);
    });
  });

  describe('POST /auth/login', () => {
    const testEmail = `login-test-${Date.now()}@example.com`;
    const testPassword = 'LoginTest123!';

    beforeAll(async () => {
      // Register a user for login tests
      await request(app.getHttpServer()).post('/auth/register').send({
        email: testEmail,
        password: testPassword,
        name: 'Login Test User',
      });
    });

    it('should login successfully with valid credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: testPassword,
        })
        .expect(200)
        .expect((res: Response) => {
          expect(res.body.data).toHaveProperty('accessToken');
          expect(typeof res.body.data.accessToken).toBe('string');
        });
    });

    it('should fail with invalid password', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: 'WrongPassword123!',
        })
        .expect(401)
        .expect((res: Response) => {
          expect(res.body.message).toContain('Invalid credentials');
        });
    });

    it('should fail with non-existent email', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: testPassword,
        })
        .expect(401)
        .expect((res: Response) => {
          expect(res.body.message).toContain('Invalid credentials');
        });
    });

    it('should fail with missing credentials', () => {
      return request(app.getHttpServer()).post('/auth/login').send({}).expect(400);
    });
  });
});
