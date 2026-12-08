export type ToastTone = 'error' | 'warning' | 'success' | 'info';

export interface ToastAction {
  label: string;
  onPress: () => void;
}

export interface Toast {
  id: number;
  tone: ToastTone;
  message: string;
  duration: number;
  action?: ToastAction;
}

export const MAX_TOASTS = 3;

const BASE_DURATION: Record<ToastTone, number> = {
  error: 6000,
  warning: 5000,
  success: 3500,
  info: 4000
};

export function getToastDuration(tone: ToastTone, hasAction: boolean): number {
  return hasAction ? 8000 : BASE_DURATION[tone];
}

export function pushToast(queue: readonly Toast[], toast: Toast): readonly Toast[] {
  const duplicate = queue.some(item => item.tone === toast.tone && item.message === toast.message);
  if (duplicate) return queue;
  return [...queue, toast].slice(-MAX_TOASTS);
}

export function removeToast(queue: readonly Toast[], id: number): readonly Toast[] {
  return queue.some(item => item.id === id) ? queue.filter(item => item.id !== id) : queue;
}
