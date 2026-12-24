import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';

/**
 * `/_next/image` decodes images for unauthenticated callers. Nothing here uses
 * it, so it stays off. `e2e/image-optimizer-disabled.test.ts` checks the
 * running server.
 */
describe('built-in image optimizer', () => {
  it('is turned off in the Next.js config', () => {
    expect(nextConfig.images).toEqual({ unoptimized: true });
  });
});
