import { TRPCClientError } from '@trpc/client';
import { z } from 'zod';

const errorData = z.object({ code: z.string() });

export type ErrorKind =
  | 'network'
  | 'server'
  | 'bad-request'
  | 'not-found'
  | 'unauthorized'
  | 'forbidden'
  | 'conflict'
  | 'unknown';

const KIND_BY_CODE: Record<string, ErrorKind> = {
  INTERNAL_SERVER_ERROR: 'server',
  BAD_REQUEST: 'bad-request',
  NOT_FOUND: 'not-found',
  UNAUTHORIZED: 'unauthorized',
  FORBIDDEN: 'forbidden',
  CONFLICT: 'conflict'
};

export function getTrpcCode(error: unknown): string | undefined {
  if (!(error instanceof TRPCClientError)) return undefined;
  return errorData.safeParse(error.data).data?.code;
}

export function getErrorKind(error: unknown): ErrorKind {
  if (!(error instanceof TRPCClientError)) return 'unknown';
  const code = getTrpcCode(error);
  if (code === undefined) return 'network';
  return KIND_BY_CODE[code] ?? 'unknown';
}
