FROM oven/bun:1.3.14 AS bun

FROM node:24-bookworm-slim AS base
# The base image lags behind Debian security updates; apply them at every build.
RUN apt-get update && apt-get upgrade -y --no-install-recommends && rm -rf /var/lib/apt/lists/*
# npm and corepack come with the Node image but are never used here (Bun installs), and carry
# their own outdated dependencies.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
  /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app

FROM base AS build
COPY . .
RUN bun install --frozen-lockfile --filter @app/web --filter @app/db
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run --filter @app/web build

# Build tools (drizzle-kit, vitest, esbuild...) stay in the build stage.
FROM base AS deps
COPY . .
RUN bun install --frozen-lockfile --production --omit=peer --filter @app/web --filter @app/db

FROM base
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=deps --chown=node:node /app /app
COPY --from=build --chown=node:node /app/apps/web/.next /app/apps/web/.next
USER node
WORKDIR /app/apps/web
EXPOSE 3000
HEALTHCHECK --interval=30s --start-period=30s --retries=3 CMD \
  node -e "fetch('http://127.0.0.1:3000/api/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"
CMD ["node", "node_modules/next/dist/bin/next", "start", "-H", "0.0.0.0", "-p", "3000"]
