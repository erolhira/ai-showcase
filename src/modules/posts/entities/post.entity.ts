import { ApiProperty } from '@nestjs/swagger';

/**
 * Post entity representing a blog post or article
 * Used for API responses
 */
export class PostEntity {
  /**
   * Unique identifier for the post
   * @example 550e8400-e29b-41d4-a716-446655440000
   */
  @ApiProperty({
    description: 'Post unique identifier',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id!: string;

  /**
   * Post title
   * @example Getting Started with NestJS
   */
  @ApiProperty({
    description: 'Post title',
    example: 'Getting Started with NestJS',
  })
  title!: string;

  /**
   * Post content body
   * @example NestJS is a progressive Node.js framework...
   */
  @ApiProperty({
    description: 'Post content body',
    example: 'NestJS is a progressive Node.js framework for building efficient applications.',
  })
  content!: string;

  /**
   * Publication status
   * @example true
   */
  @ApiProperty({
    description: 'Publication status',
    example: true,
  })
  published!: boolean;

  /**
   * Author's user ID
   * @example 550e8400-e29b-41d4-a716-446655440000
   */
  @ApiProperty({
    description: 'Author user ID',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  authorId!: string;

  /**
   * Timestamp when the post was created
   * @example 2024-01-15T10:30:00.000Z
   */
  @ApiProperty({
    description: 'Post creation timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  createdAt!: Date;

  /**
   * Timestamp when the post was last updated
   * @example 2024-01-15T10:30:00.000Z
   */
  @ApiProperty({
    description: 'Post last update timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  updatedAt!: Date;

  constructor(partial: Partial<PostEntity>) {
    Object.assign(this, partial);
  }
}
