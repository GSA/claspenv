import { createHash } from 'node:crypto';

/**
 * Generate a stable script ID
 */
export function generateID(seed: string): string {
  return createHash('sha384').update(seed).digest('base64url').slice(0, 57);
}
