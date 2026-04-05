import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * Unit tests for PostsService
 * Tests post CRUD operations with mocked PrismaService
 */
describe('PostsService', () => {
  let service: PostsService;

  const mockPost = {
    id: 'post-1',
    title: 'Test Post',
    content: 'Test content',
    published: true,
    authorId: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPrismaService = {
    post: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<PostsService>(PostsService);
    // prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('deleteLatestPostByAuthor', () => {
    it('should delete the latest post by author when user is the author', async () => {
      const authorId = 'user-1';
      const userId = 'user-1';
      const userRole = 'USER';

      mockPrismaService.post.findFirst.mockResolvedValue(mockPost);
      mockPrismaService.post.delete.mockResolvedValue(mockPost);

      await expect(
        service.deleteLatestPostByAuthor(authorId, userId, userRole),
      ).resolves.toBeUndefined();

      expect(mockPrismaService.post.findFirst).toHaveBeenCalledWith({
        where: { authorId },
        orderBy: { createdAt: 'desc' },
      });
      expect(mockPrismaService.post.delete).toHaveBeenCalledWith({
        where: { id: mockPost.id },
      });
    });

    it('should delete the latest post by author when user is admin', async () => {
      const authorId = 'user-1';
      const userId = 'user-2';
      const userRole = 'ADMIN';

      mockPrismaService.post.findFirst.mockResolvedValue(mockPost);
      mockPrismaService.post.delete.mockResolvedValue(mockPost);

      await expect(
        service.deleteLatestPostByAuthor(authorId, userId, userRole),
      ).resolves.toBeUndefined();

      expect(mockPrismaService.post.findFirst).toHaveBeenCalledWith({
        where: { authorId },
        orderBy: { createdAt: 'desc' },
      });
      expect(mockPrismaService.post.delete).toHaveBeenCalledWith({
        where: { id: mockPost.id },
      });
    });

    it('should throw ForbiddenException when user is not the author and not admin', async () => {
      const authorId = 'user-1';
      const userId = 'user-2';
      const userRole = 'USER';

      await expect(service.deleteLatestPostByAuthor(authorId, userId, userRole)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.deleteLatestPostByAuthor(authorId, userId, userRole)).rejects.toThrow(
        'You can only delete posts by yourself',
      );

      expect(mockPrismaService.post.findFirst).not.toHaveBeenCalled();
      expect(mockPrismaService.post.delete).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when no posts found for author', async () => {
      const authorId = 'user-1';
      const userId = 'user-1';
      const userRole = 'USER';

      mockPrismaService.post.findFirst.mockResolvedValue(null);

      await expect(service.deleteLatestPostByAuthor(authorId, userId, userRole)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.deleteLatestPostByAuthor(authorId, userId, userRole)).rejects.toThrow(
        `No posts found for author ${authorId}`,
      );

      expect(mockPrismaService.post.findFirst).toHaveBeenCalledWith({
        where: { authorId },
        orderBy: { createdAt: 'desc' },
      });
      expect(mockPrismaService.post.delete).not.toHaveBeenCalled();
    });
  });
});
