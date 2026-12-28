import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { appRouter, getOpenApiDocument } from '../../src/index';
import { publicProcedure, router } from '../../src/trpc';

const { paths } = getOpenApiDocument(appRouter);

describe('openapi document', () => {
  it('covers every procedure', () => {
    const names = Object.keys(appRouter._def.procedures);
    const documented = Object.keys(paths).filter(path => path.startsWith('/api/trpc/'));
    expect(names).toContain('item.create');
    expect(documented).toEqual(names.map(name => `/api/trpc/${name}`));
  });

  it('puts a query input in the URL and a mutation input in the body', () => {
    const envelope = { required: ['json'], properties: { json: { type: 'object' } } };
    const content = { 'application/json': { schema: envelope } };
    expect(paths['/api/trpc/admin.users']).toMatchObject({
      get: { parameters: [{ name: 'input', in: 'query', content }] }
    });
    expect(paths['/api/trpc/auth.login']).toMatchObject({ post: { requestBody: { content } } });
    expect(paths['/api/trpc/meta.get']?.get).not.toHaveProperty('parameters');
  });

  it('leaves out the safe-integer bounds Zod adds', () => {
    expect(JSON.stringify(paths)).not.toContain(String(Number.MAX_SAFE_INTEGER));
  });

  it('says who may call a procedure', () => {
    expect(paths['/api/trpc/meta.get']).toMatchObject({ get: { security: [] } });
    expect(paths['/api/trpc/item.list']).toMatchObject({ get: { security: [{ userToken: [] }] } });
    expect(paths['/api/trpc/admin.users']).toMatchObject({
      get: { security: [{ adminCookie: [] }] }
    });
  });

  it('describes dates as strings that need superjson meta', () => {
    const dated = router({
      remind: publicProcedure.input(z.object({ dueAt: z.date() })).mutation(() => null)
    });
    const remind = JSON.stringify(getOpenApiDocument(dated).paths['/api/trpc/remind']);
    expect(remind).toContain('"required":["json","meta"]');
    expect(remind).toContain('"format":"date-time"');
  });
});
