import { TRPCError } from '@trpc/server';
import { createItemInput, removeItemInput } from '../../shared';
import { authedProcedure, router } from '../../trpc';
import { canAddItem } from './check';
import { countItems, findItem, listItems } from './getter';
import { mapItem } from './mapper';
import { deleteItem, insertItem } from './setter';

export const itemRouter = router({
  list: authedProcedure.query(async ({ ctx }) =>
    (await listItems(ctx.db, ctx.userId)).map(mapItem)
  ),

  create: authedProcedure.input(createItemInput).mutation(async ({ ctx, input }) => {
    const existing = await findItem(ctx.db, ctx.userId, input.id);
    if (existing) return mapItem(existing);
    if (!canAddItem(await countItems(ctx.db, ctx.userId)))
      throw new TRPCError({ code: 'FORBIDDEN', message: 'item-limit' });
    const created = await insertItem(ctx.db, { ...input, userId: ctx.userId });
    if (!created) throw new TRPCError({ code: 'CONFLICT' });
    return mapItem(created);
  }),

  remove: authedProcedure.input(removeItemInput).mutation(async ({ ctx, input }) => {
    await deleteItem(ctx.db, ctx.userId, input.id);
    return { ok: true };
  })
});
