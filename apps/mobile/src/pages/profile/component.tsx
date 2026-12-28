import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import Screen from '../../commons/screen/component';
import AccountPanel from './child-component/account-panel/component';
import AppearancePanel from './child-component/appearance-panel/component';
import LanguagePanel from './child-component/language-panel/component';
import { s } from './style';

export default function Profile() {
  const { t } = useTranslation();
  return (
    <Screen>
      <Text accessibilityRole="header" className={s.title}>
        {t('profile.title')}
      </Text>
      <AccountPanel />
      <LanguagePanel />
      <AppearancePanel />
    </Screen>
  );
}
