import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

import { Types } from 'mongoose';

// =====================================================
// PARSE OBJECT ID PIPE
// =====================================================

@Injectable()
export class ParseObjectIdPipe
  implements PipeTransform
{
  transform(
    value: unknown,
    metadata: ArgumentMetadata,
  ): string {
    if (
      typeof value !== 'string' ||
      !Types.ObjectId.isValid(value)
    ) {
      throw new BadRequestException(
        'Invalid ObjectId.',
      );
    }

    return value;
  }
}

// =====================================================
// TRIM PIPE
// =====================================================

@Injectable()
export class TrimPipe
  implements PipeTransform
{
  transform(
    value: unknown,
    metadata: ArgumentMetadata,
  ): unknown {
    if (
      metadata.type !== 'body' ||
      value === null ||
      value === undefined
    ) {
      return value;
    }

    return this.trimValue(value);
  }

  private trimValue(
    value: unknown,
  ): unknown {
    // =========================
    // STRING
    // =========================

    if (typeof value === 'string') {
      return value.trim();
    }

    // =========================
    // ARRAY
    // =========================

    if (Array.isArray(value)) {
      return value.map((item) =>
        this.trimValue(item),
      );
    }

    // =========================
    // OBJECT
    // =========================

    if (
      typeof value === 'object' &&
      value !== null
    ) {
      const object =
        value as Record<string, unknown>;

      Object.keys(object).forEach(
        (key) => {
          object[key] =
            this.trimValue(
              object[key],
            );
        },
      );
    }

    return value;
  }
}

// =====================================================
// LOWERCASE PIPE
// =====================================================

@Injectable()
export class LowerCasePipe
  implements PipeTransform
{
  private readonly lowercaseFields =
    new Set([
      'email',
      'username',
    ]);

  transform(
    value: unknown,
    metadata: ArgumentMetadata,
  ): unknown {
    if (
      metadata.type !== 'body' ||
      value === null ||
      value === undefined
    ) {
      return value;
    }

    return this.lowercaseValue(value);
  }

  private lowercaseValue(
    value: unknown,
  ): unknown {
    // =========================
    // ARRAY
    // =========================

    if (Array.isArray(value)) {
      return value.map((item) =>
        this.lowercaseValue(item),
      );
    }

    // =========================
    // OBJECT
    // =========================

    if (
      typeof value === 'object' &&
      value !== null
    ) {
      const object =
        value as Record<string, unknown>;

      Object.keys(object).forEach(
        (key) => {
          if (
            this.lowercaseFields.has(
              key,
            ) &&
            typeof object[key] ===
              'string'
          ) {
            object[key] = (
              object[key] as string
            ).toLowerCase();

            return;
          }

          object[key] =
            this.lowercaseValue(
              object[key],
            );
        },
      );
    }

    return value;
  }
}