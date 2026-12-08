export function formatDateTime(date: Date): string {
  return date.toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' });
}

export function formatVerified(date: Date | null): string {
  return date ? 'Yes' : 'No';
}
