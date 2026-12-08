import { z } from 'zod';
import { DEFAULT_APP_VERSION, STORE_URLS } from '../../constants/app';

const version = z.string().regex(/^\d+\.\d+\.\d+$/);

type Env = Record<string, string | undefined>;

export function getAppRelease(env: Env = process.env) {
  const minAppVersion = version.safeParse(env.MIN_APP_VERSION).data ?? DEFAULT_APP_VERSION;
  const latestAppVersion = version.safeParse(env.LATEST_APP_VERSION).data ?? minAppVersion;
  return { minAppVersion, latestAppVersion, storeUrls: STORE_URLS };
}
