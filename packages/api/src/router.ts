import { router } from './trpc';
import { metaRouter } from './routes/meta/controller';
import { authRouter } from './routes/auth/controller';
import { accountRouter } from './routes/account/controller';
import { itemRouter } from './routes/item/controller';
import { adminRouter } from './routes/admin/controller';
import { adminSecurityRouter } from './routes/admin-security/controller';

export const appRouter = router({
  meta: metaRouter,
  auth: authRouter,
  account: accountRouter,
  item: itemRouter,
  admin: adminRouter,
  adminSecurity: adminSecurityRouter
});

export type AppRouter = typeof appRouter;
