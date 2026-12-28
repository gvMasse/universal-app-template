import Link from 'next/link';
import { STACK, SURFACES } from './getter';

export default function Landing() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5">
        <span className="text-xl font-extrabold text-primary">App</span>
        <Link href="/items" className="rounded-full bg-primary px-4 py-2 text-sm text-on-primary">
          Open the app
        </Link>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-12 px-4 py-12">
        <section className="space-y-4">
          <h1 className="text-4xl font-extrabold text-ink md:text-5xl">
            Three apps, <span className="text-primary">one API.</span>
          </h1>
          <ul className="space-y-1 text-lg text-muted">
            {STACK.map(line => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
        <section className="grid gap-4 md:grid-cols-3">
          {SURFACES.map(surface => (
            <article key={surface.title} className="rounded-2xl bg-surface-strong p-6">
              <h2 className="mb-2 text-lg font-bold text-ink">{surface.title}</h2>
              <p className="text-muted">{surface.text}</p>
            </article>
          ))}
        </section>
      </main>
      <footer className="px-4 py-6 text-center text-sm text-muted">Fake data only.</footer>
    </div>
  );
}
