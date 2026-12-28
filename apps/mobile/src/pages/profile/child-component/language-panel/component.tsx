import { useTranslation } from 'react-i18next';
import { LOCALES } from '@app/api/shared';
import { useLocale } from '../../../../hooks/use-locale';
import ChoicePanel from '../choice-panel/component';

export default function LanguagePanel() {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  return (
    <ChoicePanel
      title={t('profile.language')}
      testID="profile-locale"
      options={LOCALES.map(value => ({ value, label: t(`languages.${value}`) }))}
      value={locale}
      onChange={next => void setLocale(next)}
    />
  );
}
