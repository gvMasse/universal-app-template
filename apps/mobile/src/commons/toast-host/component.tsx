import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToasts } from '../../hooks/use-toasts';
import { dismissToast } from '../../services/toast';
import Toast from '../toast/component';

const TAB_BAR_CLEARANCE = 64;

export default function ToastHost() {
  const toasts = useToasts();
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      style={{ bottom: bottom + TAB_BAR_CLEARANCE, pointerEvents: 'box-none' }}
      className="absolute inset-x-4 gap-2"
      testID="toast-host"
    >
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </View>
  );
}
