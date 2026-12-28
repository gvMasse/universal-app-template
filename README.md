# App template

A starter for a product with a web site, a mobile app and a desktop app that all talk to one typed
API. It ships accounts, an admin back-office, the tooling, CI, releases and a hardened production
setup. One example feature, **items** (create, list, delete for the signed-in user), runs on
every surface so you can copy its shape for your own.

| Web                                           | Desktop                                               | Mobile                                                                 |
| --------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------- |
| ![Items on the web](docs/screenshots/web.png) | ![Items on the desktop](docs/screenshots/desktop.png) | <img src="docs/screenshots/mobile.png" alt="Items on iOS" width="220"> |

The back-office, at `/admin`:

![Users in the back-office](docs/screenshots/admin.png)

## How the pieces talk

```
                 ┌──────────────────────── packages/api ────────────────────────┐
                 │  shared.ts   zod schemas, limits, error codes (no server code) │
                 │  client.ts   createApiClient() → typed tRPC client            │
                 │  router.ts   procedures, served by apps/web at /api/trpc      │
                 └───────▲──────────────────────▲───────────────────────▲───────┘
                         │ same client           │ same client            │ same client
                         │ same schemas          │ same schemas           │ same schemas
   apps/web (Next 16) ───┘     apps/mobile (Expo) ┘     apps/desktop (Electron)┘
   landing, /items, /admin      iOS, Android, web        sign-in, items
   cookie for admin only        token in SecureStore     token in safeStorage
                         \               |               /
                          Bearer token + x-app-client header
                                         │
                                 packages/db (Drizzle + Postgres)
```

- A procedure's input type, output type and validation come from `packages/api`. Change a
  procedure and every client stops compiling where it no longer fits.
- Clients import `@app/api/client` and `@app/api/shared` only. Neither pulls in server code, so
  the mobile and desktop bundles stay free of `drizzle-orm` and `postgres`.
- Users sign in with a bearer token, never a cookie, so `/api/trpc` can answer any origin. The
  admin back-office uses a `SameSite=Strict` cookie and refuses cross-site requests.
- Item ids are UUIDs made on the client, so a retried create is harmless.

To add a feature, copy `packages/api/src/routes/item` and `packages/db/src/schema/item.ts`, then
each client's `items` screen. Files are split by role (`controller`, `getter`, `setter`,
`mapper`, `check`, `style`), and each role has its own unit tests.

## Layout

| Path             | What it is                                                                  |
| ---------------- | --------------------------------------------------------------------------- |
| `apps/web`       | Next 16: landing, `/items`, `/admin` back-office, the tRPC route, health.   |
| `apps/mobile`    | Expo SDK 58 with expo-router, i18n (en, fr), Maestro flows.                 |
| `apps/desktop`   | Electron + Vite + React, sandboxed renderer, Playwright test.               |
| `apps/storybook` | Component docs for the three apps, in one Storybook.                        |
| `packages/api`   | Router, services (sessions, mail, TOTP, rate limits, audit), shared client. |
| `packages/db`    | Drizzle schema, migrations, fake seed, `create-admin` script.               |
| `packages/theme` | Colours shared by every surface.                                            |
| `config`         | Local docker-compose and `.env`, ESLint rules, `production/` server setup.  |

## Getting started

Needs Bun 1.5, Docker, and for mobile Xcode or Android Studio.

```bash
bun install
```

```bash
cp config/.env.example config/.env
```

```bash
bun run db:up && bun run db:migrate && bun run db:seed
```

Postgres listens on **5434** and Mailpit on **8026** (open http://localhost:8026 to read the
verification mails). The seed creates `demo@example.com` / `demo-password-1` with three items
and an admin `admin@example.com` / `change-me-locally`.

| Command                 | What it does                                                             |
| ----------------------- | ------------------------------------------------------------------------ |
| `bun run dev:web`       | Web and API on http://localhost:3000.                                    |
| `bun run dev:mobile`    | Expo dev server. Set `EXPO_PUBLIC_API_URL` to reach the API on a device. |
| `bun run dev:desktop`   | Electron window against `VITE_API_URL` (default http://localhost:3000).  |
| `bun run dev:storybook` | Component docs on http://localhost:6006.                                 |
| `bun run admin:create`  | `bun run admin:create you@example.com "Your Name"` prints a password.    |

The first `dev:desktop` downloads the Electron binary (Electron 45 does this lazily, not at
install).

`bun run jobs:purge` deletes expired sessions, codes and rate-limit rows. Production runs it every
night from cron (`config/production/host/crontab`). Copy `packages/api/scripts/purge.ts` for your own
scheduled jobs.

## Dark mode

Web, mobile and desktop follow the light or dark setting of the device, unless the user picks Light
or Dark: in the page footer on web, in Profile on mobile, under the content on desktop. The choice
is saved per device. The back office stays light.
Each color has both values in `packages/theme`: `theme.css` for web, `theme.mobile.css` for mobile,
and `src/index.ts` for TypeScript. A test keeps the three in step and checks that text stays readable in both schemes.

- Use the names (`bg-card`, `text-ink`, `text-on-primary`), never `bg-white` or `text-white`.
- On mobile, icons and headers take a color instead of a class: use `useColors()`.
- Storybook has a Light/Dark switch in its toolbar.

## API documentation

`/admin/api-docs` shows every route in Swagger UI, for signed-in admins. It is generated from the
tRPC router and its Zod schemas, so there is nothing to update when a procedure changes. Requests
can be sent from the page in development only. For Postman or a similar tool, download
`openapi.json` from the page.

It lists inputs and who may call each procedure. Results are typed in TypeScript only: use
`RouterOutputs` from `@app/api/client`. Plain HTTP routes, such as `/api/health`, are listed by hand
in `packages/api/src/services/openapi.ts`.

## Checks

| Command                      | Runs                                                                |
| ---------------------------- | ------------------------------------------------------------------- |
| `bun run format:check`       | Prettier.                                                           |
| `bun run lint`               | ESLint: 50 lines per function, complexity 7, 4 params, 100 columns. |
| `bun run typecheck`          | Strict TypeScript in every package.                                 |
| `bun run test`               | Unit tests, plus API tests against the `app_test` database.         |
| `bun run test:e2e`           | Playwright on the web app (its own server on port 3100).            |
| `bun run test:e2e:desktop`   | Builds the desktop app and drives it with Playwright (API on 3200). |
| `bun run test:e2e:storybook` | Builds Storybook and opens every story (port 6106).                 |

`bun run build:mobile` bundles the iOS, Android and web apps, as CI does.

Mobile flows run with Maestro, see `apps/mobile/test/e2e/README.md`.

lefthook runs format, lint and typecheck before each commit, and commitlint on the message
(Conventional Commits, body lines of 100 characters at most).

## Component docs

One Storybook covers web, desktop and mobile, so the same component can be compared across apps.
Put a `component.stories.tsx` next to the component, with its types from `@app/storybook/types`:
it appears under its app, with a page listing its props. The accessibility panel checks each story.

- Each app keeps its own stylesheet, loaded from `apps/storybook/styles`.
- Mobile components are drawn by `react-native-web`, as in the Expo web build. Check the exact
  native look on a simulator.
- Write stories for components, not whole screens: those are covered by the end-to-end tests. A
  component that calls the API needs its provider, see the web `auth-form`.

## Updating dependencies

`bun outdated --filter '*'` lists what is behind. These are held back on purpose:

- **Expo's packages, React and React Native**: the Expo SDK picks the versions. React is pinned to
  the exact version React Native was built with, or the app fails at launch. Update them with
  `bunx expo install --fix` in `apps/mobile`, then match the root `resolutions`.
- **TypeScript 6 and ESLint 9**: typescript-eslint and eslint-plugin-react do not accept the next
  majors yet.
- **`@types/node` 24**: matches the Node version of the production image.
- **`parse5` and `plist`** in `resolutions`: patched versions of build-time packages. Remove them
  once jest-expo and Expo ship the fixes.

## Releases

release-please keeps one version per surface: web (the repo root), `apps/mobile` and
`apps/desktop`. A `feat:` commit bumps the minor version, `fix:` or `perf:` the patch, and a `!`
or a `BREAKING CHANGE:` footer the major. Other types ship nothing. Merging the release PR tags
the release; for mobile that also starts an EAS build, skipped while `EXPO_TOKEN` is unset (see
`docs/mobile-release.md`).

The desktop app has a build script only (`bun run build:desktop`, output in `apps/desktop/out`).
Pick a packager (electron-builder or Electron Forge) when you need installers, and build with
`VITE_API_URL` set to your API, since the renderer reads it at build time.

Production runs on one Linux server with Docker, nginx and Postgres: see
`config/production/README.md`.

## Start a new project

- [ ] Create the repo from this template (**Use this template** on GitHub), or copy it and run
      `rm -rf .git && git init`.
- [ ] Rename the `@app/` scope in every `package.json`, import, `transpilePackages`
      (`apps/web/next.config.ts`), the `--filter` scripts, `.claude/launch.json` and
      `commitlint.config.mjs`. Then `bun install` to refresh `bun.lock`.
- [ ] Rename "App": `apps/mobile/app.json` (`name`, `slug`, `scheme`), the web `metadata`, the
      desktop window title and `index.html`, the TOTP issuer and the API docs title in
      `packages/api`, and the mail
      sender name.
- [ ] Replace `com.example.app` (iOS `bundleIdentifier`, Android `package`) and the
      `example.com` hosts in `apps/mobile/eas.json` and `config/production`.
- [ ] Rename the Docker project (`name:`), containers, database and ports in `config/docker-compose.yml`,
      `config/.env.example`, `.github/workflows/ci.yml` and the test database scripts, so the
      project can run next to others.
- [ ] Set the colours in `packages/theme` and replace the icons in `apps/mobile/assets`.
- [ ] Mobile: `bunx eas-cli@latest init` to get a project id, then follow
      `docs/mobile-release.md`.
- [ ] Secrets in GitHub (Settings → Secrets and variables → Actions): `EXPO_TOKEN` for mobile
      builds. On the server, `config/production/.env` with `DOMAIN`, the database passwords and
      `RESEND_API_KEY` for real mail.
- [ ] Settings → Actions → General → tick **Allow GitHub Actions to create and approve pull
      requests**. GitHub leaves it off, and release-please fails without it.
- [ ] Settings → Rules → Rulesets: protect `main` (pull request required, CI and Security jobs as
      required checks, no force push). GitHub does not copy rulesets from a template.
- [ ] Reset the versions in `.release-please-manifest.json` and the `version` fields if you want
      to start from something other than 0.1.0.
- [ ] Replace the `items` feature with your own, the seed with your own fake data, and the pictures in
      `docs/screenshots`.
- [ ] For the template repo itself: Settings → General → tick **Template repository**.
