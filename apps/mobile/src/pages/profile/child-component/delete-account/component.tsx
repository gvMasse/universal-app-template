import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import Button from '../../../../commons/button/component';
import { deleteAccount } from '../../../../services/auth';
import { showToast } from '../../../../services/toast';
import { s } from '../../style';

export default function DeleteAccount() {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const remove = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await deleteAccount();
      showToast({ tone: 'success', message: t('profile.deleted') });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const confirm = () =>
    Alert.alert(t('profile.deleteTitle'), t('profile.deleteBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('profile.deleteConfirm'), style: 'destructive', onPress: () => void remove() }
    ]);

  return (
    <>
      <Button
        variant="ghost"
        testID="delete-account"
        title={t('profile.delete')}
        loading={busy}
        onPress={confirm}
      />
      {failed && (
        <Text accessibilityRole="alert" className={s.meta}>
          {t('profile.deleteFailed')}
        </Text>
      )}
    </>
  );
}
