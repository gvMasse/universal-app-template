import { describe, expect, it } from 'vitest';
import { COLORS } from '@app/theme';
import { readVersion, VERSION_ARG } from '../../src/shared/bridge';
import { getWindowOptions, isExternalUrl } from '../../src/main/window';
import { isValidTitle } from '../../src/renderer/src/screens/items/check';
import { countLabel, getHeading } from '../../src/renderer/src/screens/items/mapper';
import { getSignInError } from '../../src/renderer/src/screens/sign-in/mapper';
import { getThemeVariables } from '../../src/renderer/src/services/theme';

describe('main window', () => {
  it('isolates the renderer from Node', () => {
    const { webPreferences } = getWindowOptions('/app/out/main', '1.2.3');
    expect(webPreferences).toMatchObject({
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      preload: '/app/out/preload/index.js'
    });
    expect(readVersion(webPreferences?.additionalArguments ?? [])).toBe('1.2.3');
  });

  it('opens only web links outside the app', () => {
    expect(isExternalUrl('https://example.com')).toBe(true);
    expect(isExternalUrl('file:///etc/passwd')).toBe(false);
    expect(isExternalUrl('not a url')).toBe(false);
  });

  it('falls back when no version is passed', () => {
    expect(readVersion(['--other'])).toBe('0.0.0');
    expect(readVersion([`${VERSION_ARG}2.0.0`])).toBe('2.0.0');
  });
});

describe('renderer', () => {
  it('validates titles with the API rule', () => {
    expect(isValidTitle('Milk')).toBe(true);
    expect(isValidTitle(' ')).toBe(false);
  });

  it('words the heading and the count', () => {
    expect(getHeading('Alex')).toBe('Alex’s items');
    expect(getHeading(undefined)).toBe('Your items');
    expect(countLabel([])).toBe('0 items');
  });

  it('explains sign-in failures', () => {
    expect(getSignInError('invalid-credentials')).toBe('Wrong e-mail or password.');
    expect(getSignInError(null)).toContain('Cannot reach the API');
  });

  it('maps the shared theme to CSS variables', () => {
    const { light, dark } = COLORS;
    expect(getThemeVariables()['--color-primary']).toBe(
      `light-dark(${light.primary}, ${dark.primary})`
    );
  });
});
