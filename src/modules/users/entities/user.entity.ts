import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Exclude } from 'class-transformer';

/**
 * User entity representing a user in the system
 * Used for API responses with passwordHash excluded
 */
export class UserEntity {
  /**
   * Unique identifier for the user
   * @example 550e8400-e29b-41d4-a716-446655440000
   */
  @ApiProperty({
    description: 'User unique identifier',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id!: string;

  /**
   * User's email address
   * @example user@example.com
   */
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
  })
  email!: string;

  /**
   * User's display name
   * @example John Doe
   */
  @ApiProperty({
    description: 'User display name',
    example: 'John Doe',
  })
  name!: string;

  /**
   * User's role for access control
   * @example USER
   */
  @ApiProperty({
    description: 'User role',
    enum: Role,
    example: Role.USER,
  })
  role!: Role;

  /**
   * Timestamp when the user was created
   * @example 2024-01-15T10:30:00.000Z
   */
  @ApiProperty({
    description: 'User creation timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  createdAt!: Date;

  /**
   * Timestamp when the user was last updated
   * @example 2024-01-15T10:30:00.000Z
   */
  @ApiProperty({
    description: 'User last update timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  updatedAt!: Date;

  /**
   * Hashed password (never exposed in API responses)
   */
  @Exclude()
  passwordHash!: string;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
