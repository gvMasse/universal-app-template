import { useUniwind } from 'uniwind';
import { COLORS, type Scheme } from '@app/theme';

export function useScheme(): Scheme {
  return useUniwind().theme === 'dark' ? 'dark' : 'light';
}

/** For what takes a color instead of a class name: icons and navigation. */
export function useColors() {
  return COLORS[useScheme()];
}
