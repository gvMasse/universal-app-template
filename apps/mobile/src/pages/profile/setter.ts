import { useState } from 'react';
import { Share } from 'react-native';
import { api } from '../../services/api';
import { toExportJson } from './mapper';

export function useDataExport() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const download = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await Share.share({ message: toExportJson(await api.account.export.query()) });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return { busy, failed, download };
}
