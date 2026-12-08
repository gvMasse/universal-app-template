import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LOCALES } from '@app/api/shared';
import { useLocale } from '../../../../hooks/use-locale';
import { s } from '../../style';

export default function LanguagePanel() {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  return (
    <View className={s.panel}>
      <Text className={s.panelTitle}>{t('profile.language')}</Text>
      <View className={s.chips}>
        {LOCALES.map(item => (
          <Pressable
            key={item}
            accessibilityRole="radio"
            accessibilityState={{ checked: item === locale }}
            testID={`profile-locale-${item}`}
            onPress={() => void setLocale(item)}
            className={s.chip(item === locale)}
          >
            <Text className={s.chipText(item === locale)}>{t(`languages.${item}`)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
