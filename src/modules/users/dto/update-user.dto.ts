import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, MaxLength, IsOptional } from 'class-validator';

/**
 * Data Transfer Object for updating user information
 * Only allows updating the user's display name
 */
export class UpdateUserDto {
  /**
   * Updated user display name
   * @example Jane Smith
   */
  @ApiProperty({
    description: 'Updated user display name',
    example: 'Jane Smith',
    required: false,
  })
  @IsString({ message: 'Name must be a string' })
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Name must not exceed 100 characters' })
  @IsOptional()
  name?: string;
}
