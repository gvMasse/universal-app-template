import type { Locale } from '@app/db/locale';
import type { schema } from '@app/db';

type UserRow = typeof schema.user.$inferSelect;

export type PublicUser = Omit<UserRow, 'passwordHash'>;

export function mapUser({ passwordHash: _, ...user }: UserRow): PublicUser {
  return user;
}

const VERIFICATION_MAIL: Record<Locale, { subject: string; intro: string; outro: string }> = {
  fr: {
    subject: 'Votre code de vérification',
    intro: 'Voici votre code pour confirmer votre adresse e-mail :',
    outro: 'Il est valable 30 minutes. Si vous n’avez pas créé de compte, ignorez ce message.'
  },
  en: {
    subject: 'Your verification code',
    intro: 'Here is your code to confirm your e-mail address:',
    outro: 'It is valid for 30 minutes. If you did not create an account, ignore this message.'
  }
};

export function getVerificationMail(locale: Locale, code: string) {
  const { subject, intro, outro } = VERIFICATION_MAIL[locale];
  return { subject, text: `${intro}\n\n${code}\n\n${outro}` };
}
