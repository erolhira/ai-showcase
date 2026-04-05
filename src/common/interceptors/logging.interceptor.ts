import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';

/**
 * Logging interceptor that logs HTTP request details and response times.
 * Provides observability into API usage and performance.
 *
 * @remarks
 * This interceptor logs:
 * - HTTP method and URL
 * - Response time in milliseconds
 * - Request completion status
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  /**
   * Intercepts HTTP requests to log their details and measure response time
   *
   * @param context - Execution context containing request metadata
   * @param next - Call handler to invoke the route handler
   * @returns Observable that completes when the request is processed
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const method = request.method;
    const url = request.url;
    const now = Date.now();

    return next.handle().pipe(
      tap(() => {
        const responseTime = Date.now() - now;
        this.logger.log(`[${method}] ${url} — ${responseTime}ms`);
      }),
    );
  }
}
