import type { Db } from '@app/db';
import type { MailSender } from './services/mail';

export interface Context {
  db: Db;
  sessionToken: string | null;
  adminToken: string | null;
  ip: string | null;
  mail: MailSender;
  client: string | null;
}
