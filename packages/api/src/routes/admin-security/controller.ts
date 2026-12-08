import { TRPCError } from '@trpc/server';
import {
  confirmTwoFactor,
  disableTwoFactor,
  getTwoFactorStatus,
  startTwoFactor
} from '../../services/admin-two-factor';
import { adminProcedure, router } from '../../trpc';
import { codeInput } from './validation';

export const adminSecurityRouter = router({
  status: adminProcedure.query(({ ctx }) => getTwoFactorStatus(ctx.db, ctx.admin.id)),

  start: adminProcedure.mutation(({ ctx }) => startTwoFactor(ctx.db, ctx.admin)),

  confirm: adminProcedure.input(codeInput).mutation(async ({ ctx, input }) => {
    const recoveryCodes = await confirmTwoFactor(ctx.db, ctx.admin, {
      code: input.code,
      ip: ctx.ip
    });
    if (!recoveryCodes) throw new TRPCError({ code: 'BAD_REQUEST', message: 'invalid-code' });
    return { recoveryCodes };
  }),

  disable: adminProcedure.input(codeInput).mutation(async ({ ctx, input }) => {
    if (!(await disableTwoFactor(ctx.db, ctx.admin, { code: input.code, ip: ctx.ip })))
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'invalid-code' });
    return { ok: true };
  })
});
