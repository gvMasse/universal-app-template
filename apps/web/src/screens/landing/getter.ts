export const SURFACES = [
  {
    title: 'Web',
    text: 'Next.js with a landing page, a signed-in area and a backoffice with two-factor login.'
  },
  {
    title: 'Mobile',
    text: 'Expo with secure token storage, French and English, and a Maestro flow.'
  },
  {
    title: 'Desktop',
    text: 'Electron, Vite and React, signing in and listing items through the same client.'
  }
] as const;

export const STACK = [
  'One tRPC router, one typed client: change the API and every app fails typecheck.',
  'Postgres with Drizzle migrations and a fake seed.',
  'CI, security scans, release-please and a hardened production image.'
] as const;
