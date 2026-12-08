import { publicProcedure, router } from '../../trpc';
import { getAppRelease } from './getter';

export const metaRouter = router({
  get: publicProcedure.query(() => ({ ...getAppRelease(), serverTime: new Date() }))
});
