import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COLORS, type ColorName, type Scheme } from '../../src';

const AA_TEXT = 4.5;

const READABLE_PAIRS: [ColorName, ColorName[]][] = [
  ['ink', ['page', 'card', 'surface', 'surface-strong']],
  ['muted', ['page', 'card', 'surface']],
  ['primary', ['page', 'card', 'surface']],
  ['danger', ['page', 'card', 'surface']],
  ['on-primary', ['primary', 'primary-strong']],
  ['warning-ink', ['warning-bg']]
];

function getLuminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map(start => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrast(first: string, second: string): number {
  const [dark = 0, light = 0] = [getLuminance(first), getLuminance(second)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

const readCss = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

describe('stylesheets', () => {
  it('theme.css declares exactly the colors exported to TypeScript', () => {
    const declared = [
      ...readCss('theme.css').matchAll(
        /--color-([\w-]+): light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\);/g
      )
    ];
    const pick = (index: number) =>
      Object.fromEntries(declared.map(match => [match[1], match[index]]));
    expect({ light: pick(2), dark: pick(3) }).toEqual(COLORS);
  });

  it('theme.mobile.css declares the same colors', () => {
    const [, light = '', dark = ''] = readCss('theme.mobile.css').split('@variant');
    const read = (block: string) =>
      Object.fromEntries(
        [...block.matchAll(/--color-([\w-]+): (#[0-9a-f]{6});/g)].map(match => [match[1], match[2]])
      );
    expect({ light: read(light), dark: read(dark) }).toEqual(COLORS);
  });
});

describe.each<Scheme>(['light', 'dark'])('%s colors', scheme => {
  const colors = COLORS[scheme];
  const pairs = READABLE_PAIRS.flatMap(([text, grounds]) => grounds.map(g => [text, g] as const));

  it.each(pairs)('keep %s readable on %s', (text, ground) => {
    expect(getContrast(colors[text], colors[ground])).toBeGreaterThanOrEqual(AA_TEXT);
  });
});
