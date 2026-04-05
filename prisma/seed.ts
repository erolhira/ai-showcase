import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Seeds the database with initial data for development and testing
 * Creates admin and regular users with sample posts
 */
async function main(): Promise<void> {
  console.log('🌱 Starting database seed...');

  // Hash passwords for seeded users
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const userPasswordHash = await bcrypt.hash('User123!', 10);

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPasswordHash,
      name: 'Admin User',
      role: Role.ADMIN,
    },
  });
  console.log('✅ Created admin user:', adminUser.email);

  // Create regular user
  const regularUser = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      passwordHash: userPasswordHash,
      name: 'Regular User',
      role: Role.USER,
    },
  });
  console.log('✅ Created regular user:', regularUser.email);

  // Create sample posts for admin user
  const adminPost1 = await prisma.post.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      title: 'Getting Started with NestJS',
      content:
        'NestJS is a progressive Node.js framework for building efficient, reliable and scalable server-side applications. It uses modern JavaScript, is built with TypeScript and combines elements of OOP, FP, and FRP.',
      published: true,
      authorId: adminUser.id,
    },
  });
  console.log('✅ Created post:', adminPost1.title);

  const adminPost2 = await prisma.post.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      title: 'Prisma ORM Best Practices',
      content:
        'Prisma is a next-generation ORM that helps developers build faster and make fewer errors. This post covers best practices for using Prisma with NestJS.',
      published: true,
      authorId: adminUser.id,
    },
  });
  console.log('✅ Created post:', adminPost2.title);

  // Create sample posts for regular user
  const userPost1 = await prisma.post.upsert({
    where: { id: '00000000-0000-0000-0000-000000000003' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000003',
      title: 'My First Blog Post',
      content: 'This is my first blog post on this platform. Excited to share my thoughts!',
      published: true,
      authorId: regularUser.id,
    },
  });
  console.log('✅ Created post:', userPost1.title);

  const userPost2 = await prisma.post.upsert({
    where: { id: '00000000-0000-0000-0000-000000000004' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000004',
      title: 'Draft: Upcoming Features',
      content: 'Working on some exciting new features. Stay tuned!',
      published: false,
      authorId: regularUser.id,
    },
  });
  console.log('✅ Created draft post:', userPost2.title);

  console.log('🎉 Database seed completed successfully!');
  console.log('\n📝 Test credentials:');
  console.log('Admin: admin@example.com / Admin123!');
  console.log('User:  user@example.com / User123!');
}

main()
  .catch((error) => {
    console.error('❌ Error during database seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
