import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserEntity } from './entities/user.entity';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

/**
 * Users controller handling user management operations
 * All routes require authentication via JWT
 */
@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseInterceptors(ClassSerializerInterceptor)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Creates a new user (admin only)
   *
   * @param createUserDto - User creation data
   * @returns The created user entity
   */
  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new user (admin only)' })
  @ApiResponse({
    status: 201,
    description: 'User successfully created',
    type: UserEntity,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin role required',
  })
  @ApiResponse({
    status: 409,
    description: 'Email already exists',
  })
  async create(@Body() createUserDto: CreateUserDto): Promise<UserEntity> {
    return this.usersService.create(createUserDto);
  }

  /**
   * Retrieves all users (admin only)
   *
   * @returns Array of all user entities
   */
  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get all users (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'List of all users',
    type: [UserEntity],
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin role required',
  })
  async findAll(): Promise<UserEntity[]> {
    return this.usersService.findAll();
  }

  /**
   * Retrieves a single user by ID
   * Users can only view their own profile unless they are admins
   *
   * @param id - User ID to retrieve
   * @param currentUser - Currently authenticated user
   * @returns The user entity
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID (admin or own profile)' })
  @ApiResponse({
    status: 200,
    description: 'User details',
    type: UserEntity,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Can only view own profile',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<UserEntity> {
    return this.usersService.findOne(id, currentUser.sub, currentUser.role);
  }

  /**
   * Updates a user's information (own profile only)
   *
   * @param id - User ID to update
   * @param updateUserDto - Updated user data
   * @param currentUser - Currently authenticated user
   * @returns The updated user entity
   */
  @Patch(':id')
  @ApiOperation({ summary: 'Update user (own profile only)' })
  @ApiResponse({
    status: 200,
    description: 'User successfully updated',
    type: UserEntity,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Can only update own profile',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<UserEntity> {
    return this.usersService.update(id, updateUserDto, currentUser.sub);
  }

  /**
   * Deletes a user (admin only)
   *
   * @param id - User ID to delete
   * @returns The deleted user entity
   */
  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete user (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'User successfully deleted',
    type: UserEntity,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin role required',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async remove(@Param('id') id: string): Promise<UserEntity> {
    return this.usersService.remove(id);
  }
}
