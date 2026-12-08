/** Groups of four, so the secret can be typed into an app without losing one's place. */
export function formatSecret(secret: string): string {
  return secret.match(/.{1,4}/g)?.join(' ') ?? '';
}

export function getCodeError(message: string | undefined): string | null {
  if (!message) return null;
  return message === 'invalid-code' ? 'Wrong code. Check the phone’s clock.' : message;
}

export function formatEnabledAt(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
