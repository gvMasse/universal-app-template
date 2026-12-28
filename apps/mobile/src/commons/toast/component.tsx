import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutDown, LinearTransition } from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { useColors } from '../../hooks/use-colors';
import type { Toast as ToastData } from '../../utils/toast-queue';
import { s, TONE } from './style';

interface Props {
  toast: ToastData;
  onDismiss: (id: number) => void;
}

function useAutoDismiss({ id, duration }: ToastData, onDismiss: (id: number) => void) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, onDismiss]);
}

export default function Toast({ toast, onDismiss }: Props) {
  const { t } = useTranslation();
  const colors = useColors();
  const { id, tone, message, action } = toast;
  useAutoDismiss(toast, onDismiss);

  const runAction = () => {
    action?.onPress();
    onDismiss(id);
  };

  return (
    <Animated.View entering={FadeInUp} exiting={FadeOutDown} layout={LinearTransition}>
      <View
        accessibilityRole={tone === 'error' ? 'alert' : 'summary'}
        accessibilityLiveRegion="polite"
        testID={`toast-${tone}`}
        className={s.container(tone)}
      >
        <Ionicons name={TONE[tone].icon} size={22} color={colors[TONE[tone].color]} />
        <Text className={s.message}>{message}</Text>
        {action ? (
          <Pressable accessibilityRole="button" onPress={runAction} testID="toast-action">
            <Text className={s.action}>{action.label}</Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('toast.dismiss')}
          hitSlop={12}
          onPress={() => onDismiss(id)}
          className={s.dismiss}
          testID="toast-dismiss"
        >
          <Ionicons name="close" size={18} color={colors.muted} />
        </Pressable>
      </View>
    </Animated.View>
  );
}
