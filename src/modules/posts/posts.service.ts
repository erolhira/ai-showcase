import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostEntity } from './entities/post.entity';

/**
 * Pagination query parameters
 */
export interface PaginationQuery {
  /** Page number (1-based) */
  page?: number;
  /** Number of items per page */
  limit?: number;
  /** Filter by publication status */
  published?: boolean;
}

/**
 * Service for managing post operations
 * Handles CRUD operations for posts with proper authorization checks
 */
@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Creates a new post
   *
   * @param createPostDto - Post creation data
   * @param authorId - ID of the user creating the post
   * @returns The created post entity
   */
  async create(createPostDto: CreatePostDto, authorId: string): Promise<PostEntity> {
    const post = await this.prisma.post.create({
      data: {
        title: createPostDto.title,
        content: createPostDto.content,
        published: createPostDto.published ?? false,
        authorId,
      },
    });

    return new PostEntity(post);
  }

  /**
   * Retrieves all posts with optional pagination and filtering
   * Public users can only see published posts
   *
   * @param query - Pagination and filter parameters
   * @param isAuthenticated - Whether the request is authenticated
   * @returns Array of post entities
   */
  async findAll(query: PaginationQuery, isAuthenticated: boolean): Promise<PostEntity[]> {
    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 10;
    const skip = (page - 1) * limit;

    const where = {
      ...(query.published !== undefined && { published: query.published }),
      // Non-authenticated users can only see published posts
      ...(!isAuthenticated && { published: true }),
    };

    const posts = await this.prisma.post.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return posts.map((post) => new PostEntity(post));
  }

  /**
   * Retrieves a single post by ID
   * Public users can only view published posts
   *
   * @param id - Post ID to retrieve
   * @param isAuthenticated - Whether the request is authenticated
   * @returns The post entity
   * @throws NotFoundException if post is not found or not published (for public access)
   */
  async findOne(id: string, isAuthenticated: boolean): Promise<PostEntity> {
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    // Non-authenticated users can only view published posts
    if (!isAuthenticated && !post.published) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    return new PostEntity(post);
  }

  /**
   * Updates a post
   * Only the author or admins can update a post
   *
   * @param id - Post ID to update
   * @param updatePostDto - Updated post data
   * @param userId - ID of the user making the request
   * @param userRole - Role of the user making the request
   * @returns The updated post entity
   * @throws NotFoundException if post is not found
   * @throws ForbiddenException if user is not the author or admin
   */
  async update(
    id: string,
    updatePostDto: UpdatePostDto,
    userId: string,
    userRole: string,
  ): Promise<PostEntity> {
    const existingPost = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!existingPost) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    // Check authorization: only author or admin can update
    if (existingPost.authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only update your own posts');
    }

    const post = await this.prisma.post.update({
      where: { id },
      data: updatePostDto,
    });

    return new PostEntity(post);
  }

  /**
   * Deletes a post
   * Only the author or admins can delete a post
   *
   * @param id - Post ID to delete
   * @param userId - ID of the user making the request
   * @param userRole - Role of the user making the request
   * @returns The deleted post entity
   * @throws NotFoundException if post is not found
   * @throws ForbiddenException if user is not the author or admin
   */
  async remove(id: string, userId: string, userRole: string): Promise<PostEntity> {
    const existingPost = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!existingPost) {
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    // Check authorization: only author or admin can delete
    if (existingPost.authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only delete your own posts');
    }

    const post = await this.prisma.post.delete({
      where: { id },
    });

    return new PostEntity(post);
  }

  /**
   * Deletes the latest post by a specific author
   * Only the author or admins can delete posts
   *
   * @param authorId - ID of the author whose latest post to delete
   * @param userId - ID of the user making the request
   * @param userRole - Role of the user making the request
   * @throws NotFoundException if no posts found for the author
   * @throws ForbiddenException if user is not the author or admin
   */
  async deleteLatestPostByAuthor(
    authorId: string,
    userId: string,
    userRole: string,
  ): Promise<void> {
    // Check authorization: only author or admin can delete
    if (authorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only delete posts by yourself');
    }

    // Find the latest post by author
    const latestPost = await this.prisma.post.findFirst({
      where: { authorId },
      orderBy: { createdAt: 'desc' },
    });

    if (!latestPost) {
      throw new NotFoundException(`No posts found for author ${authorId}`);
    }

    // Delete the post
    await this.prisma.post.delete({
      where: { id: latestPost.id },
    });
  }
}
