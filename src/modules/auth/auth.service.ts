import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from '../../common/decorators/current-user.decorator';

/**
 * Authentication response containing the access token
 */
export interface AuthResponse {
  /** JWT access token */
  accessToken: string;
}

/**
 * Service handling user authentication and authorization
 * Manages user registration, login, and JWT token generation
 */
@Injectable()
export class AuthService {
  /** Number of bcrypt salt rounds for password hashing */
  private readonly saltRounds = 10;

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /**
   * Registers a new user account
   * Hashes the password and creates a user record in the database
   *
   * @param registerDto - Registration data containing email, password, and name
   * @returns Authentication response with access token
   * @throws ConflictException if the email is already registered
   */
  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(registerDto.password, this.saltRounds);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: registerDto.email,
        passwordHash,
        name: registerDto.name,
      },
    });

    // Generate and return JWT token
    return this.generateToken(user.id, user.email, user.role);
  }

  /**
   * Authenticates a user with email and password
   * Validates credentials and generates a JWT token
   *
   * @param loginDto - Login credentials containing email and password
   * @returns Authentication response with access token
   * @throws UnauthorizedException if credentials are invalid
   */
  async login(loginDto: LoginDto): Promise<AuthResponse> {
    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate and return JWT token
    return this.generateToken(user.id, user.email, user.role);
  }

  /**
   * Generates a JWT access token for the authenticated user
   *
   * @param userId - The user's unique identifier
   * @param email - The user's email address
   * @param role - The user's role
   * @returns Authentication response with access token
   */
  private generateToken(userId: string, email: string, role: string): AuthResponse {
    const payload: JwtPayload = {
      sub: userId,
      email,
      role,
    };

    const accessToken = this.jwtService.sign(payload);

    return { accessToken };
  }
}
