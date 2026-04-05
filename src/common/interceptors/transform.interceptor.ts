import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Response structure wrapper
 */
export interface Response<T> {
  /** Response data */
  data: T;
  /** HTTP status code */
  statusCode: number;
  /** Response timestamp */
  timestamp: string;
}

/**
 * Transform interceptor that wraps all successful responses in a consistent format.
 * Provides a standardized response structure across the entire API.
 *
 * @remarks
 * All successful responses are wrapped in an object containing:
 * - data: The actual response payload
 * - statusCode: HTTP status code
 * - timestamp: ISO 8601 timestamp
 */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  /**
   * Intercepts the response and wraps it in a standardized format
   *
   * @param context - Execution context containing response metadata
   * @param next - Call handler to invoke the route handler
   * @returns Observable of the transformed response
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    const statusCode = context.switchToHttp().getResponse().statusCode;

    return next.handle().pipe(
      map((data) => ({
        data,
        statusCode,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
