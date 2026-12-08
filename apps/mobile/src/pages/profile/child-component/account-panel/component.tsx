import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Button from '../../../../commons/button/component';
import { useSession } from '../../../../hooks/use-session';
import { signOut } from '../../../../services/auth';
import { s } from '../../style';
import DeleteAccount from '../delete-account/component';
import ExportData from '../export-data/component';

function VerifyNotice() {
  const { t } = useTranslation();
  return (
    <View className={s.notice} testID="profile-unverified">
      <Text className={s.noticeText}>{t('profile.unverified')}</Text>
      <Button
        variant="secondary"
        testID="profile-verify"
        title={t('verify.title')}
        onPress={() => router.push('/verify-email')}
      />
    </View>
  );
}

function SignedIn() {
  const { t } = useTranslation();
  const { user } = useSession();
  return (
    <>
      {user && (
        <View testID="profile-user">
          <Text className={s.name}>{user.name}</Text>
          <Text className={s.meta}>{user.email}</Text>
        </View>
      )}
      {user?.emailVerifiedAt === null && <VerifyNotice />}
      <Button
        variant="secondary"
        testID="logout"
        title={t('profile.logout')}
        onPress={() => void signOut()}
      />
      <ExportData />
      <DeleteAccount />
    </>
  );
}

function SignedOut() {
  const { t } = useTranslation();
  return (
    <>
      <Button testID="login" title={t('profile.login')} onPress={() => router.push('/login')} />
      <Button
        variant="ghost"
        testID="register"
        title={t('profile.register')}
        onPress={() => router.push('/register')}
      />
    </>
  );
}

export default function AccountPanel() {
  const { t } = useTranslation();
  const { isLoggedIn } = useSession();
  return (
    <View className={s.panel}>
      <Text className={s.panelTitle}>{t('profile.account')}</Text>
      {isLoggedIn ? <SignedIn /> : <SignedOut />}
    </View>
  );
}
