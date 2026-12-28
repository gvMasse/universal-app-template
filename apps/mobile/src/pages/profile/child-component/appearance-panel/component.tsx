import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { THEME_CHOICES, type ThemeChoice } from '@app/theme';
import { applyTheme, readTheme, saveTheme } from '../../../../services/theme';
import ChoicePanel from '../choice-panel/component';

export default function AppearancePanel() {
  const { t } = useTranslation();
  const [theme, setTheme] = useState(readTheme);

  const choose = (next: ThemeChoice) => {
    setTheme(next);
    applyTheme(next);
    void saveTheme(next);
  };

  return (
    <ChoicePanel
      title={t('profile.appearance')}
      testID="profile-theme"
      options={THEME_CHOICES.map(value => ({ value, label: t(`themes.${value}`) }))}
      value={theme}
      onChange={choose}
    />
  );
}
