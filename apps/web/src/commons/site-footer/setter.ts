'use server';

import { toThemeChoice } from '@app/theme';
import { writeTheme } from '@/services/theme';

export async function chooseTheme(formData: FormData) {
  await writeTheme(toThemeChoice(formData.get('theme')));
}
