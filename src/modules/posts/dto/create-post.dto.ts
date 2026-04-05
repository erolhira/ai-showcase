import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength, IsBoolean, IsOptional } from 'class-validator';

/**
 * Data Transfer Object for creating a new post
 */
export class CreatePostDto {
  /**
   * Post title
   * @example Getting Started with NestJS
   */
  @ApiProperty({
    description: 'Post title',
    example: 'Getting Started with NestJS',
  })
  @IsString({ message: 'Title must be a string' })
  @IsNotEmpty({ message: 'Title is required' })
  @MinLength(3, { message: 'Title must be at least 3 characters long' })
  @MaxLength(200, { message: 'Title must not exceed 200 characters' })
  title!: string;

  /**
   * Post content body
   * @example NestJS is a progressive Node.js framework for building efficient, reliable and scalable server-side applications.
   */
  @ApiProperty({
    description: 'Post content body',
    example:
      'NestJS is a progressive Node.js framework for building efficient, reliable and scalable server-side applications.',
  })
  @IsString({ message: 'Content must be a string' })
  @IsNotEmpty({ message: 'Content is required' })
  @MinLength(10, { message: 'Content must be at least 10 characters long' })
  content!: string;

  /**
   * Publication status (defaults to false if not specified)
   * @example true
   */
  @ApiProperty({
    description: 'Publication status',
    example: false,
    required: false,
    default: false,
  })
  @IsBoolean({ message: 'Published must be a boolean value' })
  @IsOptional()
  published?: boolean;
}
