import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';

/**
 * Custom pipe to parse and validate integer values from request parameters.
 * Provides detailed error messages when parsing fails.
 *
 * @example
 * ```typescript
 * @Get(':id')
 * findOne(@Param('id', ParseIntPipe) id: number) {
 *   return this.service.findOne(id);
 * }
 * ```
 */
@Injectable()
export class ParseIntPipe implements PipeTransform<string, number> {
  /**
   * Transforms a string value to an integer
   *
   * @param value - The string value to parse
   * @param metadata - Metadata about the parameter being transformed
   * @returns The parsed integer value
   * @throws BadRequestException if the value cannot be parsed as an integer
   */
  transform(value: string, metadata: ArgumentMetadata): number {
    const val = parseInt(value, 10);
    if (isNaN(val)) {
      throw new BadRequestException(
        `Validation failed: "${metadata.data}" must be a valid integer`,
      );
    }
    return val;
  }
}
