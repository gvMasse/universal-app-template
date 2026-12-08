import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Button from '../../commons/button/component';
import Screen from '../../commons/screen/component';
import TextField from '../../commons/text-field/component';
import { useSession } from '../../hooks/use-session';
import { isCompleteCode, keepDigits } from './mapper';
import { useVerifyEmail } from './setter';
import { s } from './style';

export default function VerifyEmail() {
  const { t } = useTranslation();
  const { user } = useSession();
  const [code, setCode] = useState('');
  const { verify, resend, verifying, resending, resendIn, message } = useVerifyEmail();

  return (
    <Screen edges={[]}>
      <Text accessibilityRole="header" className={s.title}>
        {t('verify.title')}
      </Text>
      <Text className={s.body}>{t('verify.body', { email: user?.email ?? '' })}</Text>
      <TextField
        label={t('verify.code')}
        testID="verify-code"
        value={code}
        onChange={value => setCode(keepDigits(value))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={6}
      />
      {message && (
        <Text accessibilityRole="alert" className={s.message(message.tone)}>
          {message.text}
        </Text>
      )}
      <View className={s.actions}>
        <Button
          testID="verify-submit"
          title={t('verify.submit')}
          disabled={!isCompleteCode(code)}
          loading={verifying}
          onPress={() => verify(code)}
        />
        <Button
          variant="secondary"
          testID="verify-resend"
          title={resendIn > 0 ? t('verify.resendIn', { seconds: resendIn }) : t('verify.resend')}
          disabled={resendIn > 0}
          loading={resending}
          onPress={resend}
        />
        <Button variant="ghost" title={t('verify.later')} onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
