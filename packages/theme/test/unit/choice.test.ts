import { describe, expect, it } from 'vitest';
import { toThemeChoice } from '../../src';

describe('theme choice', () => {
  it('follows the device until a known choice is saved', () => {
    expect(toThemeChoice('dark')).toBe('dark');
    expect(toThemeChoice(null)).toBe('system');
    expect(toThemeChoice('purple')).toBe('system');
  });
});
