import { AccessibilityInfo } from 'react-native';
import {
  getToastDuration,
  pushToast,
  removeToast,
  type Toast,
  type ToastAction,
  type ToastTone
} from '../utils/toast-queue';

interface ToastInput {
  tone: ToastTone;
  message: string;
  action?: ToastAction;
  duration?: number;
}

let queue: readonly Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function emit(next: readonly Toast[]) {
  if (next === queue) return;
  queue = next;
  listeners.forEach(listener => listener());
}

export function showToast({ tone, message, action, duration }: ToastInput) {
  const id = nextId++;
  const toast: Toast = {
    id,
    tone,
    message,
    action,
    duration: duration ?? getToastDuration(tone, action !== undefined)
  };
  const next = pushToast(queue, toast);
  if (next === queue) return;
  AccessibilityInfo.announceForAccessibility(message);
  emit(next);
}

export function dismissToast(id: number) {
  emit(removeToast(queue, id));
}

export function subscribeToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getToasts() {
  return queue;
}
