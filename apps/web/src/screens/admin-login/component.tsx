'use client';

import { useActionState, type InputHTMLAttributes } from 'react';
import { login, type LoginState } from './setter';

const initial: LoginState = { error: null, email: '', challenge: null };

function Field({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        required
        className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
        {...input}
      />
    </label>
  );
}

function PasswordStep({ email }: { email: string }) {
  return (
    <>
      <Field
        label="E-mail"
        name="email"
        type="email"
        autoComplete="username"
        autoFocus
        defaultValue={email}
      />
      <Field label="Password" name="password" type="password" autoComplete="current-password" />
    </>
  );
}

function CodeStep({ email, challenge }: { email: string; challenge: string }) {
  return (
    <>
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="challenge" value={challenge} />
      <p className="text-sm text-slate-600">
        Type the 6-digit code from your authenticator app, or a recovery code.
      </p>
      <Field
        label="Code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        key={challenge}
      />
    </>
  );
}

function submitLabel(pending: boolean, codeStep: boolean): string {
  if (pending) return codeStep ? 'Checking…' : 'Signing in…';
  return codeStep ? 'Verify' : 'Sign in';
}

export default function AdminLogin() {
  const [state, action, pending] = useActionState(login, initial);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900 scheme-light">
      <form
        action={action}
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200"
      >
        <h1 className="text-xl font-semibold text-slate-900">App backoffice</h1>
        {process.env.NODE_ENV === 'development' && (
          <p className="text-sm text-slate-500">
            Local account: admin@example.com / change-me-locally (created by bun run db:seed).
          </p>
        )}
        {state.challenge ? (
          <CodeStep email={state.email} challenge={state.challenge} />
        ) : (
          <PasswordStep email={state.email} />
        )}
        {state.error && (
          <p role="alert" className="text-sm text-red-600">
            {state.error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitLabel(pending, state.challenge !== null)}
        </button>
      </form>
    </main>
  );
}
