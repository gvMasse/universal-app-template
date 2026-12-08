import type { RouterOutputs } from '@app/api/client';

export type AuditRow = RouterOutputs['admin']['audit'][number];

const ACTION_LABELS: Record<string, string> = {
  login: 'Sign-in',
  logout: 'Sign-out',
  'totp.enable': 'Two-factor login on',
  'totp.disable': 'Two-factor login off'
};

export function formatAction(action: string): string {
  return ACTION_LABELS[action] ?? action;
}

export function formatDetails(details: AuditRow['details']): string {
  return Object.entries(details)
    .map(([key, value]) => `${key}: ${String(value)}`)
    .join(', ');
}
