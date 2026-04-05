import { registerAs } from '@nestjs/config';

/**
 * JWT configuration factory
 * Provides JWT authentication settings from environment variables
 *
 * @returns Configuration object with JWT settings
 */
export default registerAs('jwt', () => ({
  /** Secret key used to sign JWT tokens */
  secret: process.env.JWT_SECRET,

  /** Token expiration time (e.g., '1d', '7d', '30d') */
  expiresIn: process.env.JWT_EXPIRES_IN || '1d',
}));
