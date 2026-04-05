import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * PrismaModule provides the PrismaService globally to all modules.
 * Marked as @Global() to avoid having to import it in every module that needs database access.
 *
 * @remarks
 * This module should be imported once in AppModule.
 * The PrismaService will then be available for injection in any service across the application.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
