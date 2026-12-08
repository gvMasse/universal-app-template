import { TRPCError } from '@trpc/server';
import { eq } from 'drizzle-orm';
import { schema } from '@app/db';
import { profileInput } from '../../shared';
import { authedProcedure, router } from '../../trpc';
import { mapUser } from '../auth/mapper';
import { getAccountExport } from './getter';

export const accountRouter = router({
  update: authedProcedure.input(profileInput.partial()).mutation(async ({ ctx, input }) => {
    const [updated] = await ctx.db
      .update(schema.user)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(schema.user.id, ctx.userId))
      .returning();
    if (!updated) throw new TRPCError({ code: 'NOT_FOUND' });
    return mapUser(updated);
  }),

  export: authedProcedure.query(async ({ ctx }) => {
    const data = await getAccountExport(ctx.db, ctx.userId);
    if (!data) throw new TRPCError({ code: 'NOT_FOUND' });
    return data;
  }),

  remove: authedProcedure.mutation(async ({ ctx }) => {
    await ctx.db.delete(schema.user).where(eq(schema.user.id, ctx.userId));
    return { ok: true };
  })
});
