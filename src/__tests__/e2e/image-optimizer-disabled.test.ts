import { describe, expect, it } from 'vitest';
import { getBaseUrl } from './helpers';

/**
 * The built-in image optimizer must refuse every request, whatever the source.
 * `/api/og/image` is the case that matters most: it returns outside bytes to a
 * caller with no session, and the optimizer accepts any same-site path.
 */
const OUTSIDE_IMAGE = 'https://github.githubassets.com/favicons/favicon.png';

const SOURCES: Array<[string, string]> = [
  ['a static file', '/icon.png'],
  ['an outside image through the proxy', `/api/og/image?src=${encodeURIComponent(OUTSIDE_IMAGE)}`],
  ['a stored image path', '/api/media/users/x/profile/y/z.avif'],
  ['an absolute outside URL', OUTSIDE_IMAGE],
];

function optimizerUrl(source: string): string {
  return `${getBaseUrl()}/_next/image?url=${encodeURIComponent(source)}&w=64&q=75`;
}

describe('GET /_next/image', () => {
  it.each(SOURCES)('refuses %s', async (_label, source) => {
    const res = await fetch(optimizerUrl(source), { headers: { Accept: 'image/avif,image/webp' } });
    expect(res.status).toBe(404);
    expect(res.headers.get('content-type') ?? '').not.toMatch(/^image\//);
  });

  it('refuses a request with no parameters', async () => {
    const res = await fetch(`${getBaseUrl()}/_next/image`);
    expect(res.status).toBe(404);
  });

  it('still serves the original static file', async () => {
    const res = await fetch(`${getBaseUrl()}/icon.png`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
  });
});
