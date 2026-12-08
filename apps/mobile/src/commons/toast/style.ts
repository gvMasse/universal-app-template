import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '@app/theme';
import type { ToastTone } from '../../utils/toast-queue';

type IconName = ComponentProps<typeof Ionicons>['name'];

export const TONE: Record<ToastTone, { icon: IconName; color: string; border: string }> = {
  error: { icon: 'alert-circle', color: COLORS.danger, border: 'border-danger' },
  warning: { icon: 'warning', color: COLORS.alert, border: 'border-alert' },
  success: { icon: 'checkmark-circle', color: COLORS.success, border: 'border-success' },
  info: { icon: 'information-circle', color: COLORS.info, border: 'border-info' }
};

export const s = {
  container: (tone: ToastTone) =>
    `flex-row items-center gap-3 rounded-2xl border-s-4 bg-white py-3 ps-3 pe-2 shadow-md ${TONE[tone].border}`,
  message: 'flex-1 text-sm font-medium text-ink',
  action: 'px-2 py-1 text-sm font-bold text-primary',
  dismiss: 'p-1'
};
