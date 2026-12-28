import { useState } from 'react';
import { THEME_CHOICES, toThemeChoice, type ThemeChoice } from '@app/theme';

const LABELS: Record<ThemeChoice, string> = { system: 'System', light: 'Light', dark: 'Dark' };

export default function ThemePicker({ initial }: { initial: ThemeChoice }) {
  const [theme, setTheme] = useState(initial);

  const choose = (next: ThemeChoice) => {
    setTheme(next);
    void window.desktop.writeTheme(next);
  };

  return (
    <label className="theme-picker">
      Appearance
      <select value={theme} onChange={event => choose(toThemeChoice(event.target.value))}>
        {THEME_CHOICES.map(choice => (
          <option key={choice} value={choice}>
            {LABELS[choice]}
          </option>
        ))}
      </select>
    </label>
  );
}
