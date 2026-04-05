import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

/**
 * Data Transfer Object for user login
 * Contains validation rules for authenticating a user
 */
export class LoginDto {
  /**
   * User's email address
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
   * User's password
   * @example MySecurePass123!
   */
  @ApiProperty({
    description: 'User password',
    example: 'MySecurePass123!',
  })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  password!: string;
}
