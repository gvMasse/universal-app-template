'use client';

import { useState, type FormEvent } from 'react';
import { AUTH_COPY, type AuthMode } from '../../mapper';
import { useAuthForm } from '../../setter';
import { s } from '../../style';

function read(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
}

export default function AuthForm() {
  const [mode, setMode] = useState<AuthMode>('login');
  const { submit, error, pending } = useAuthForm(mode);
  const copy = AUTH_COPY[mode];

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void submit({
      name: read(form, 'name'),
      email: read(form, 'email'),
      password: read(form, 'password')
    });
  };

  return (
    <form className={s.card} onSubmit={onSubmit}>
      <h1 className={s.title}>{copy.title}</h1>
      {mode === 'register' && (
        <label className={s.label}>
          <span>Name</span>
          <input name="name" required autoComplete="name" className={s.input} />
        </label>
      )}
      <label className={s.label}>
        <span>E-mail</span>
        <input name="email" type="email" required autoComplete="email" className={s.input} />
      </label>
      <label className={s.label}>
        <span>Password</span>
        <input name="password" type="password" required className={s.input} />
      </label>
      {error && (
        <p role="alert" className={s.error}>
          {error}
        </p>
      )}
      <div className="flex items-center justify-between">
        <button type="submit" className={s.primary} disabled={pending}>
          {copy.submit}
        </button>
        <button
          type="button"
          className={s.link}
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
        >
          {copy.switch}
        </button>
      </div>
    </form>
  );
}
