import { registerAs } from '@nestjs/config';

/**
 * Application configuration factory
 * Provides application-level settings from environment variables
 *
 * @returns Configuration object with app settings
 */
export default registerAs('app', () => ({
  /** Node environment (development, production, test) */
  nodeEnv: process.env.NODE_ENV || 'development',

  /** Application listening port */
  port: parseInt(process.env.PORT || '3000', 10),

  /** Allowed CORS origins (comma-separated string converted to array) */
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
}));
