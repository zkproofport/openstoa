/**
 * No stack may present a screen as a UIKit modal. The host's error modal and
 * proof review cannot appear while such a screen is sliding in, and on iOS the
 * app then takes no touches after the screen closes (iPhone, 2026-12-24).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIR = join(__dirname, '../navigation/stacks');
const stacks = readdirSync(DIR).filter((name) => name.endsWith('.tsx'));

describe('stack screens are cards', () => {
  it.each(stacks)('%s', (file) => {
    const source = readFileSync(join(DIR, file), 'utf8');
    const used = [...source.matchAll(/presentation: '([^']+)'/g)].map((match) => match[1]);
    expect(used.filter((value) => value !== 'card')).toEqual([]);
    if (source.includes('name="InAppBrowser"')) expect(used).toContain('card');
  });

  it('covers the four stacks that open links', () => {
    const withBrowser = stacks.filter((file) => readFileSync(join(DIR, file), 'utf8').includes('name="InAppBrowser"'));
    expect(withBrowser.sort()).toEqual(['ChatStack.tsx', 'FeedStack.tsx', 'ProfileStack.tsx', 'TopicsStack.tsx']);
  });
});
