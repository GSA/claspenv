import { createHash } from 'node:crypto';

/**
 * Generate a believable value for use as a script or deployment ID
 */
export function generateID(seed: string): string {
  return createHash('sha384').update(seed).digest('base64url').slice(0, 57);
}
