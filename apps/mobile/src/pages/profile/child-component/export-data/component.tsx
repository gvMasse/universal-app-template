import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import Button from '../../../../commons/button/component';
import { useDataExport } from '../../setter';
import { s } from '../../style';

export default function ExportData() {
  const { t } = useTranslation();
  const { busy, failed, download } = useDataExport();
  return (
    <>
      <Button
        variant="secondary"
        icon="download"
        testID="export-data"
        title={t('profile.export')}
        loading={busy}
        onPress={() => void download()}
      />
      {failed && (
        <Text accessibilityRole="alert" className={s.meta}>
          {t('profile.exportFailed')}
        </Text>
      )}
    </>
  );
}
