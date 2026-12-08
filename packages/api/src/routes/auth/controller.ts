import { TRPCError } from '@trpc/server';
import { hashPassword, schema, verifyPassword } from '@app/db';
import { RATE_LIMITS } from '../../constants/app';
import {
  canResend,
  getLastSentAt,
  sendVerificationCode,
  verifyCode
} from '../../services/email-verification';
import { logger } from '../../services/logger';
import { consumeRateLimit, hitRateLimit, isRateLimited } from '../../services/rate-limit';
import { loginInput, registerInput, verifyEmailInput } from '../../shared';
import { authedProcedure, publicProcedure, router } from '../../trpc';
import { findUserByEmail, getUserRow } from './getter';
import { mapUser } from './mapper';
import { createSession, deleteSession } from './setter';

const ipKey = (scope: string, ip: string | null) => (ip === null ? null : `${scope}:ip:${ip}`);
const failureKey = (email: string) => `login:email:${email}`;
const rateLimited = () => new TRPCError({ code: 'TOO_MANY_REQUESTS', message: 'rate-limited' });

export const authRouter = router({
  register: publicProcedure.input(registerInput).mutation(async ({ ctx, input }) => {
    await consumeRateLimit(ctx.db, ipKey('register', ctx.ip), RATE_LIMITS.registerIp);
    const { password, ...profile } = input;
    if (await findUserByEmail(ctx.db, input.email))
      throw new TRPCError({ code: 'CONFLICT', message: 'email-taken' });

    const [created] = await ctx.db
      .insert(schema.user)
      .values({ ...profile, passwordHash: await hashPassword(password) })
      .returning();
    if (!created) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });
    ctx.trace.identify(created.id);
    await sendVerificationCode(ctx.db, ctx.mail, created).catch((error: unknown) =>
      logger.error('verification mail failed', { error: String(error) })
    );

    return { token: await createSession(ctx.db, created.id), user: mapUser(created) };
  }),

  login: publicProcedure.input(loginInput).mutation(async ({ ctx, input }) => {
    await consumeRateLimit(ctx.db, ipKey('login', ctx.ip), RATE_LIMITS.loginIp);
    if (await isRateLimited(ctx.db, failureKey(input.email), RATE_LIMITS.loginFailures))
      throw rateLimited();

    const found = await findUserByEmail(ctx.db, input.email);
    if (found) ctx.trace.identify(found.id);
    if (!found || !(await verifyPassword(input.password, found.passwordHash))) {
      await hitRateLimit(ctx.db, failureKey(input.email), RATE_LIMITS.loginFailures);
      throw new TRPCError({ code: 'UNAUTHORIZED', message: 'invalid-credentials' });
    }

    return { token: await createSession(ctx.db, found.id), user: mapUser(found) };
  }),

  me: authedProcedure.query(async ({ ctx }) => mapUser(await getUserRow(ctx.db, ctx.userId))),

  verifyEmail: authedProcedure.input(verifyEmailInput).mutation(async ({ ctx, input }) => {
    const result = await verifyCode(ctx.db, ctx.userId, input.code);
    if (result !== 'verified') throw new TRPCError({ code: 'BAD_REQUEST', message: result });
    return mapUser(await getUserRow(ctx.db, ctx.userId));
  }),

  resendVerification: authedProcedure.mutation(async ({ ctx }) => {
    const found = await getUserRow(ctx.db, ctx.userId);
    if (found.emailVerifiedAt) return { sent: false };
    if (!canResend(await getLastSentAt(ctx.db, found.id)))
      throw new TRPCError({ code: 'TOO_MANY_REQUESTS', message: 'resend-too-soon' });
    await consumeRateLimit(ctx.db, `verify:user:${found.id}`, RATE_LIMITS.verificationResend);
    await sendVerificationCode(ctx.db, ctx.mail, found);
    return { sent: true };
  }),

  logout: authedProcedure.mutation(async ({ ctx }) => {
    if (ctx.sessionToken) await deleteSession(ctx.db, ctx.sessionToken);
    return { ok: true };
  })
});
