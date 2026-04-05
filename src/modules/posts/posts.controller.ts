import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  ParseBoolPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostEntity } from './entities/post.entity';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

/**
 * Posts controller handling blog post operations
 * Some routes are public, others require authentication
 */
@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  /**
   * Creates a new post (authenticated users only)
   *
   * @param createPostDto - Post creation data
   * @param currentUser - Currently authenticated user
   * @returns The created post entity
   */
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new post (authenticated)' })
  @ApiResponse({
    status: 201,
    description: 'Post successfully created',
    type: PostEntity,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  async create(
    @Body() createPostDto: CreatePostDto,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<PostEntity> {
    return this.postsService.create(createPostDto, currentUser.sub);
  }

  /**
   * Retrieves all posts with optional pagination and filtering
   * Public route - unauthenticated users can only see published posts
   *
   * @param page - Page number (defaults to 1)
   * @param limit - Items per page (defaults to 10)
   * @param published - Filter by publication status
   * @param currentUser - Currently authenticated user (optional)
   * @returns Array of post entities
   */
  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all posts (public for published, auth for all)' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10)',
  })
  @ApiQuery({
    name: 'published',
    required: false,
    type: Boolean,
    description: 'Filter by publication status',
  })
  @ApiResponse({
    status: 200,
    description: 'List of posts',
    type: [PostEntity],
  })
  async findAll(
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('published', new ParseBoolPipe({ optional: true })) published?: boolean,
    @CurrentUser() currentUser?: JwtPayload,
  ): Promise<PostEntity[]> {
    return this.postsService.findAll({ page, limit, published }, !!currentUser);
  }

  /**
   * Retrieves a single post by ID
   * Public route - unauthenticated users can only view published posts
   *
   * @param id - Post ID to retrieve
   * @param currentUser - Currently authenticated user (optional)
   * @returns The post entity
   */
  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get post by ID (public for published, auth for all)' })
  @ApiResponse({
    status: 200,
    description: 'Post details',
    type: PostEntity,
  })
  @ApiResponse({
    status: 404,
    description: 'Post not found',
  })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() currentUser?: JwtPayload,
  ): Promise<PostEntity> {
    return this.postsService.findOne(id, !!currentUser);
  }

  /**
   * Updates a post (author or admin only)
   *
   * @param id - Post ID to update
   * @param updatePostDto - Updated post data
   * @param currentUser - Currently authenticated user
   * @returns The updated post entity
   */
  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update post (author or admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Post successfully updated',
    type: PostEntity,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Can only update own posts',
  })
  @ApiResponse({
    status: 404,
    description: 'Post not found',
  })
  async update(
    @Param('id') id: string,
    @Body() updatePostDto: UpdatePostDto,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<PostEntity> {
    return this.postsService.update(id, updatePostDto, currentUser.sub, currentUser.role);
  }

  /**
   * Deletes a post (author or admin only)
   *
   * @param id - Post ID to delete
   * @param currentUser - Currently authenticated user
   * @returns The deleted post entity
   */
  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete post (author or admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Post successfully deleted',
    type: PostEntity,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Can only delete own posts',
  })
  @ApiResponse({
    status: 404,
    description: 'Post not found',
  })
  async remove(
    @Param('id') id: string,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<PostEntity> {
    return this.postsService.remove(id, currentUser.sub, currentUser.role);
  }

  /**
   * Deletes the latest post by a specific author (author or admin only)
   *
   * @param authorId - ID of the author whose latest post to delete
   * @param currentUser - Currently authenticated user
   * @returns void (204 No Content)
   */
  @Delete('authors/:authorId/latest-post')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete latest post by author (author or admin only)' })
  @ApiResponse({
    status: 204,
    description: 'Post deleted successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Can only delete own posts',
  })
  @ApiResponse({
    status: 404,
    description: 'No posts found for author',
  })
  async deleteLatestPostByAuthor(
    @Param('authorId') authorId: string,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<void> {
    await this.postsService.deleteLatestPostByAuthor(authorId, currentUser.sub, currentUser.role);
  }
}
