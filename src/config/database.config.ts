import { registerAs } from '@nestjs/config';

/**
 * Database configuration factory
 * Provides database connection settings from environment variables
 *
 * @returns Configuration object with database settings
 */
export default registerAs('database', () => ({
  /** PostgreSQL connection URL for Prisma */
  url: process.env.DATABASE_URL,
}));
