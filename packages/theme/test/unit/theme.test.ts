import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COLORS } from '../../src';

describe('theme.css', () => {
  it('declares exactly the colors exported to TypeScript', () => {
    const css = readFileSync(new URL('../../theme.css', import.meta.url), 'utf8');
    const declared = Object.fromEntries(
      [...css.matchAll(/--color-([\w-]+):\s*(#[0-9A-Fa-f]{6});/g)].map(([, name, value]) => [
        name,
        value
      ])
    );
    expect(declared).toEqual(COLORS);
  });
});
