import { logger } from './logger';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface MailSender {
  send(message: MailMessage): Promise<void>;
}

async function postJson(url: string, body: unknown, headers: Record<string, string> = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error(`mail: HTTP ${response.status} from ${new URL(url).host}`);
}

/** Development only: the message, code included, goes to the server log. */
export function createLogMailSender(): MailSender {
  return {
    send: async message => logger.info('mail (not sent)', { ...message })
  };
}

/** Local catcher: messages show at http://localhost:8026. */
export function createMailpitSender(baseUrl: string, from: string): MailSender {
  return {
    send: ({ to, subject, text }) =>
      postJson(`${baseUrl}/api/v1/send`, {
        From: { Email: from },
        To: [{ Email: to }],
        Subject: subject,
        Text: text
      })
  };
}

export function createResendSender(apiKey: string, from: string): MailSender {
  return {
    send: ({ to, subject, text }) =>
      postJson(
        'https://api.resend.com/emails',
        { from, to: [to], subject, text },
        { authorization: `Bearer ${apiKey}` }
      )
  };
}

export interface MailSettings {
  provider: string;
  from: string;
  mailpitUrl: string;
  resendKey: string | null;
}

export function createMailSender({
  provider,
  from,
  mailpitUrl,
  resendKey
}: MailSettings): MailSender {
  if (provider === 'mailpit') return createMailpitSender(mailpitUrl, from);
  if (provider === 'resend' && resendKey) return createResendSender(resendKey, from);
  return createLogMailSender();
}

export function readMailSettings(env: Record<string, string | undefined>): MailSettings {
  return {
    provider: env.MAIL_PROVIDER ?? 'log',
    from: env.MAIL_FROM ?? 'App <no-reply@app.example.com>',
    mailpitUrl: env.MAILPIT_URL ?? 'http://localhost:8026',
    resendKey: env.RESEND_API_KEY ?? null
  };
}
