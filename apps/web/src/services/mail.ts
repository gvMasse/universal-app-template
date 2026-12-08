import { createMailSender, type MailSender } from '@app/api';
import { env } from '@/constants/env';

declare global {
  var appMail: MailSender | undefined;
}

export function getMail(): MailSender {
  globalThis.appMail ??= createMailSender(env.mail);
  return globalThis.appMail;
}
