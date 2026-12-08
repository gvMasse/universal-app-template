import { adminProcedure, router } from '../../trpc';
import { listAudit, listUsers } from './getter';
import { listInput } from './validation';

export const adminRouter = router({
  users: adminProcedure.input(listInput).query(({ ctx, input }) => listUsers(ctx.db, input.limit)),
  audit: adminProcedure.input(listInput).query(({ ctx, input }) => listAudit(ctx.db, input.limit))
});
