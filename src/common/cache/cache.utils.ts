import { createHash } from 'crypto';

export function createCacheHash(
  value: unknown,
): string {
  return createHash('sha256')
    .update(
      JSON.stringify(value),
    )
    .digest('hex');
}