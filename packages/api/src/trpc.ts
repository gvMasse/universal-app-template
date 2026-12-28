import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';
import type { Context } from './context';
import { getAdminSession } from './services/admin-session';
import { logger } from './services/logger';
import { getSessionUserId } from './services/session';

function createTrace() {
  let userId: string | null = null;
  let adminId: string | null = null;
  return {
    identify: (id: string) => {
      userId = id;
    },
    identifyAdmin: (id: string) => {
      adminId = id;
    },
    userId: () => userId,
    adminId: () => adminId
  };
}

export type Access = 'public' | 'user' | 'admin';

/** Read by the API docs, so they show who may call a procedure. */
export interface ProcedureMeta {
  access: Access;
}

const t = initTRPC.context<Context>().meta<ProcedureMeta>().create({ transformer: superjson });

const logged = t.procedure.use(async ({ ctx, path, type, next }) => {
  const trace = createTrace();
  const startedAt = performance.now();
  const result = await next({ ctx: { trace } });
  logger.info('api call', {
    path,
    type,
    status: result.ok ? 'OK' : result.error.code,
    durationMs: Math.round(performance.now() - startedAt),
    userId: trace.userId(),
    adminId: trace.adminId(),
    client: ctx.client
  });
  return result;
});

export const router = t.router;
export const publicProcedure = logged.meta({ access: 'public' });
export const createCallerFactory = t.createCallerFactory;

export const authedProcedure = logged.meta({ access: 'user' }).use(async ({ ctx, next }) => {
  const userId = await getSessionUserId(ctx.db, ctx.sessionToken);
  if (!userId) throw new TRPCError({ code: 'UNAUTHORIZED' });

  ctx.trace.identify(userId);
  return next({ ctx: { ...ctx, userId } });
});

export const adminProcedure = logged.meta({ access: 'admin' }).use(async ({ ctx, next }) => {
  const admin = await getAdminSession(ctx.db, ctx.adminToken);
  if (!admin) throw new TRPCError({ code: 'UNAUTHORIZED' });

  ctx.trace.identifyAdmin(admin.id);
  return next({ ctx: { ...ctx, admin } });
});
