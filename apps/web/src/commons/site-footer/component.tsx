import { THEME_CHOICES, type ThemeChoice } from '@app/theme';
import { chooseTheme } from './setter';

const LABELS: Record<ThemeChoice, string> = { system: 'System', light: 'Light', dark: 'Dark' };

const getChipStyle = (active: boolean) =>
  `rounded-full px-3 py-1 ${active ? 'bg-primary text-on-primary' : 'bg-surface-strong text-ink'}`;

export default function SiteFooter({ theme }: { theme: ThemeChoice }) {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-4 px-4 py-6 text-sm text-muted">
      <span>Fake data only.</span>
      <form
        action={chooseTheme}
        role="group"
        aria-label="Appearance"
        className="flex items-center gap-2"
      >
        <span>Appearance</span>
        {THEME_CHOICES.map(choice => (
          <button
            key={choice}
            type="submit"
            name="theme"
            value={choice}
            aria-pressed={choice === theme}
            className={getChipStyle(choice === theme)}
          >
            {LABELS[choice]}
          </button>
        ))}
      </form>
    </footer>
  );
}
