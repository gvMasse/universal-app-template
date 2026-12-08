import { schema, type Db } from '@app/db';

export interface AuditActor {
  id: string;
  email: string;
}

export interface AuditEntry {
  action: string;
  target?: string;
  details?: schema.AuditDetails;
}

export async function recordAudit(db: Db, actor: AuditActor, ip: string | null, entry: AuditEntry) {
  await db.insert(schema.adminAudit).values({
    adminId: actor.id,
    adminEmail: actor.email,
    action: entry.action,
    target: entry.target ?? null,
    details: entry.details ?? {},
    ip
  });
}
