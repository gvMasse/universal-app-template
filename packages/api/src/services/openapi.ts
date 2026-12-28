import type { AnyRouter } from '@trpc/server';
import { z } from 'zod';
import { ADMIN_COOKIE } from '../constants/app';
import type { Access } from '../trpc';

type Json = Record<string, unknown>;

interface Procedure {
  path: string;
  type: 'query' | 'mutation';
  access: Access;
  input: z.ZodType | null;
}

const procedureShape = z.custom<{ _def: unknown }>(
  value => typeof value === 'function' && '_def' in value
);
const definitionShape = z.object({
  type: z.enum(['query', 'mutation']),
  meta: z.object({ access: z.enum(['public', 'user', 'admin']) }),
  inputs: z.array(z.instanceof(z.ZodType)).max(1)
});

const SECURITY: Record<Access, Json[]> = {
  public: [],
  user: [{ userToken: [] }],
  admin: [{ adminCookie: [] }]
};

const ACCESS_LABELS: Record<Access, string> = {
  public: 'Public',
  user: 'Signed-in user',
  admin: 'Back office'
};

const DATE_NOTE = 'Dates travel as ISO strings, listed in `meta.values`: `{"dueAt": ["Date"]}`.';

const DESCRIPTION = `Generated from the tRPC router and its Zod schemas.

Every call wraps its input in \`{"json": …}\` (superjson), and its result is in \`result.data.json\`.
Results are typed in TypeScript only (\`RouterOutputs\` in \`@app/api/client\`), so their fields are
not listed here.`;

function readProcedures(router: AnyRouter): Procedure[] {
  return Object.entries(router._def.procedures).map(([path, procedure]) => {
    const { type, meta, inputs } = definitionShape.parse(procedureShape.parse(procedure)._def);
    return { path, type, access: meta.access, input: inputs[0] ?? null };
  });
}

function toInputSchema(input: z.ZodType): { schema: Json; hasDate: boolean } {
  let hasDate = false;
  const { $schema: _dialect, ...schema } = z.toJSONSchema(input, {
    io: 'input',
    unrepresentable: 'any',
    override: ({ zodSchema, jsonSchema }) => {
      // Zod bounds every integer to the safe range, which Swagger would show as the example.
      if (jsonSchema.maximum === Number.MAX_SAFE_INTEGER)
        Object.assign(jsonSchema, { maximum: undefined });
      if (jsonSchema.minimum === Number.MIN_SAFE_INTEGER)
        Object.assign(jsonSchema, { minimum: undefined });
      if (zodSchema._zod.def.type !== 'date') return;
      hasDate = true;
      Object.assign(jsonSchema, { type: 'string', format: 'date-time' });
    }
  });
  return { schema, hasDate };
}

function toEnvelope(schema: Json, hasDate: boolean): Json {
  const meta = { type: 'object', description: DATE_NOTE };
  return {
    type: 'object',
    required: hasDate ? ['json', 'meta'] : ['json'],
    properties: hasDate ? { json: schema, meta } : { json: schema }
  };
}

function toRequest({ type, input }: Procedure): Json {
  if (!input) return {};
  const { schema, hasDate } = toInputSchema(input);
  const content = { 'application/json': { schema: toEnvelope(schema, hasDate) } };
  if (type === 'mutation') return { requestBody: { required: true, content } };
  return { parameters: [{ name: 'input', in: 'query', required: true, content }] };
}

function toOperation(procedure: Procedure): Json {
  return {
    operationId: procedure.path,
    tags: [procedure.path.split('.')[0]],
    summary: ACCESS_LABELS[procedure.access],
    security: SECURITY[procedure.access],
    ...toRequest(procedure),
    responses: {
      200: { $ref: '#/components/responses/Result' },
      default: { $ref: '#/components/responses/Error' }
    }
  };
}

const jsonResponse = (description: string, properties: Json): Json => ({
  description,
  content: { 'application/json': { schema: { type: 'object', properties } } }
});

const COMPONENTS = {
  securitySchemes: {
    userToken: {
      type: 'http',
      scheme: 'bearer',
      description: 'The `token` returned by `auth.login`.'
    },
    adminCookie: {
      type: 'apiKey',
      in: 'cookie',
      name: ADMIN_COOKIE,
      description: 'Set by the back-office login, and only accepted from the same site.'
    }
  },
  responses: {
    Result: jsonResponse('The result, in `result.data.json`.', {
      result: {
        type: 'object',
        properties: { data: { type: 'object', properties: { json: {}, meta: {} } } }
      }
    }),
    Error: jsonResponse('A tRPC error.', {
      error: {
        type: 'object',
        properties: {
          json: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              code: { type: 'integer' },
              data: {
                type: 'object',
                properties: {
                  code: { type: 'string', examples: ['UNAUTHORIZED'] },
                  httpStatus: { type: 'integer' },
                  path: { type: 'string' }
                }
              }
            }
          }
        }
      }
    })
  }
} satisfies Json;

/** Routes that are plain HTTP handlers of the web app, outside the router. */
const HTTP_PATHS = {
  '/api/health': {
    get: {
      operationId: 'health',
      tags: ['http'],
      summary: 'Health check',
      security: [],
      responses: {
        200: { description: 'The app answers and reaches its database.' },
        503: { description: 'The database is down.' }
      }
    }
  }
} satisfies Json;

export function getOpenApiDocument(router: AnyRouter) {
  const procedures = readProcedures(router).map(procedure => [
    `/api/trpc/${procedure.path}`,
    { [procedure.type === 'query' ? 'get' : 'post']: toOperation(procedure) }
  ]);
  const paths: Record<string, Json> = { ...HTTP_PATHS, ...Object.fromEntries(procedures) };
  return {
    openapi: '3.1.0',
    info: { title: 'App API', version: '1', description: DESCRIPTION },
    servers: [{ url: '/' }],
    paths,
    components: COMPONENTS
  };
}
