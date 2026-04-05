import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserEntity } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

/**
 * Service for managing user operations
 * Handles CRUD operations for users with proper authorization checks
 */
@Injectable()
export class UsersService {
  /** Number of bcrypt salt rounds for password hashing */
  private readonly saltRounds = 10;

  constructor(private prisma: PrismaService) {}

  /**
   * Creates a new user (admin only)
   *
   * @param createUserDto - User creation data
   * @returns The created user entity
   */
  async create(createUserDto: CreateUserDto): Promise<UserEntity> {
    const passwordHash = await bcrypt.hash(createUserDto.password, this.saltRounds);

    const user = await this.prisma.user.create({
      data: {
        email: createUserDto.email,
        passwordHash,
        name: createUserDto.name,
        role: createUserDto.role,
      },
    });

    return new UserEntity(user);
  }

  /**
   * Retrieves all users (admin only)
   *
   * @returns Array of all user entities
   */
  async findAll(): Promise<UserEntity[]> {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user) => new UserEntity(user));
  }

  /**
   * Retrieves a single user by ID
   * Users can only view their own profile unless they are admins
   *
   * @param id - User ID to retrieve
   * @param requestingUserId - ID of the user making the request
   * @param requestingUserRole - Role of the user making the request
   * @returns The user entity
   * @throws NotFoundException if user is not found
   * @throws ForbiddenException if user tries to access another user's profile
   */
  async findOne(
    id: string,
    requestingUserId: string,
    requestingUserRole: string,
  ): Promise<UserEntity> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Check authorization: users can only view their own profile unless they're admins
    if (requestingUserRole !== 'ADMIN' && requestingUserId !== id) {
      throw new ForbiddenException('You can only view your own profile');
    }

    return new UserEntity(user);
  }

  /**
   * Updates a user's information
   * Users can only update their own profile
   *
   * @param id - User ID to update
   * @param updateUserDto - Updated user data
   * @param requestingUserId - ID of the user making the request
   * @returns The updated user entity
   * @throws NotFoundException if user is not found
   * @throws ForbiddenException if user tries to update another user's profile
   */
  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    requestingUserId: string,
  ): Promise<UserEntity> {
    // Check if user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Check authorization: users can only update their own profile
    if (requestingUserId !== id) {
      throw new ForbiddenException('You can only update your own profile');
    }

    // Update user
    const user = await this.prisma.user.update({
      where: { id },
      data: updateUserDto,
    });

    return new UserEntity(user);
  }

  /**
   * Soft deletes a user (admin only)
   * This is a placeholder for soft delete - in production, you'd add a deletedAt field
   *
   * @param id - User ID to delete
   * @returns The deleted user entity
   * @throws NotFoundException if user is not found
   */
  async remove(id: string): Promise<UserEntity> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // In production, implement soft delete with a deletedAt timestamp
    // For now, we'll perform a hard delete
    const deletedUser = await this.prisma.user.delete({
      where: { id },
    });

    return new UserEntity(deletedUser);
  }
}
