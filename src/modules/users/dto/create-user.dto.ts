import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { Role } from '@prisma/client';

/**
 * Data Transfer Object for creating a new user
 * Used by administrators to create user accounts with specific roles
 */
export class CreateUserDto {
  /**
   * User's email address (must be valid and unique)
   * @example user@example.com
   */
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
  })
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;

  /**
   * User's password (minimum 8 characters, must contain uppercase, lowercase, and number)
   * @example MySecurePass123!
   */
  @ApiProperty({
    description: 'User password (min 8 chars, must include uppercase, lowercase, and number)',
    example: 'MySecurePass123!',
    minLength: 8,
  })
  @IsString({ message: 'Password must be a string' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(128, { message: 'Password must not exceed 128 characters' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  @IsNotEmpty({ message: 'Password is required' })
  password!: string;

  /**
   * User's display name
   * @example John Doe
   */
  @ApiProperty({
    description: 'User display name',
    example: 'John Doe',
  })
  @IsString({ message: 'Name must be a string' })
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Name must not exceed 100 characters' })
  @IsNotEmpty({ message: 'Name is required' })
  name!: string;

  /**
   * User's role (defaults to USER if not specified)
   * @example USER
   */
  @ApiProperty({
    description: 'User role',
    enum: Role,
    example: Role.USER,
    required: false,
  })
  @IsEnum(Role, { message: 'Role must be either USER or ADMIN' })
  @IsOptional()
  role?: Role;
}
