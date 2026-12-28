import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';
import type { ColorName } from '@app/theme';
import type { ToastTone } from '../../utils/toast-queue';

type IconName = ComponentProps<typeof Ionicons>['name'];

export const TONE: Record<ToastTone, { icon: IconName; color: ColorName; border: string }> = {
  error: { icon: 'alert-circle', color: 'danger', border: 'border-danger' },
  warning: { icon: 'warning', color: 'alert', border: 'border-alert' },
  success: { icon: 'checkmark-circle', color: 'success', border: 'border-success' },
  info: { icon: 'information-circle', color: 'info', border: 'border-info' }
};

export const s = {
  container: (tone: ToastTone) =>
    `flex-row items-center gap-3 rounded-2xl border-s-4 bg-card py-3 ps-3 pe-2 shadow-md ${TONE[tone].border}`,
  message: 'flex-1 text-sm font-medium text-ink',
  action: 'px-2 py-1 text-sm font-bold text-primary',
  dismiss: 'p-1'
};
