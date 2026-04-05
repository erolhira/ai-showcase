import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, MaxLength, IsBoolean, IsOptional } from 'class-validator';

/**
 * Data Transfer Object for updating a post
 * All fields are optional
 */
export class UpdatePostDto {
  /**
   * Updated post title
   * @example Advanced NestJS Techniques
   */
  @ApiProperty({
    description: 'Updated post title',
    example: 'Advanced NestJS Techniques',
    required: false,
  })
  @IsString({ message: 'Title must be a string' })
  @MinLength(3, { message: 'Title must be at least 3 characters long' })
  @MaxLength(200, { message: 'Title must not exceed 200 characters' })
  @IsOptional()
  title?: string;

  /**
   * Updated post content
   * @example Learn advanced techniques for building scalable NestJS applications.
   */
  @ApiProperty({
    description: 'Updated post content body',
    example: 'Learn advanced techniques for building scalable NestJS applications.',
    required: false,
  })
  @IsString({ message: 'Content must be a string' })
  @MinLength(10, { message: 'Content must be at least 10 characters long' })
  @IsOptional()
  content?: string;

  /**
   * Updated publication status
   * @example true
   */
  @ApiProperty({
    description: 'Updated publication status',
    example: true,
    required: false,
  })
  @IsBoolean({ message: 'Published must be a boolean value' })
  @IsOptional()
  published?: boolean;
}
