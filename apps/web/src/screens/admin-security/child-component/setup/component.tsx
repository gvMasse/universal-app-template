'use client';

import { useState } from 'react';
import { getCodeError, formatSecret } from '../../mapper';
import type { TwoFactor } from '../../getter';
import { s } from '../../style';

function ConfirmForm({ twoFactor }: { twoFactor: TwoFactor }) {
  const [code, setCode] = useState('');
  const error = getCodeError(twoFactor.confirm.error?.message);
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={event => {
        event.preventDefault();
        twoFactor.confirm.mutate({ code });
      }}
    >
      <label className={s.label}>
        <span>Code shown by the app</span>
        <input
          className={s.input}
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={event => setCode(event.target.value)}
        />
      </label>
      <button type="submit" className={s.primary} disabled={twoFactor.confirm.isPending}>
        Turn on
      </button>
      {error && (
        <p role="alert" className={`${s.error} w-full`}>
          {error}
        </p>
      )}
    </form>
  );
}

export default function Setup({ twoFactor }: { twoFactor: TwoFactor }) {
  const started = twoFactor.start.data;
  if (!started)
    return (
      <div className={s.card}>
        <p>
          Two-factor login asks, on top of the password, for a 6-digit code from an app on your
          phone (Aegis, 2FAS, Google Authenticator…).
        </p>
        <button
          type="button"
          className={s.primary}
          disabled={twoFactor.start.isPending}
          onClick={() => twoFactor.start.mutate()}
        >
          Set up two-factor login
        </button>
      </div>
    );
  return (
    <div className={s.card}>
      <p>In the app, add an account with this key (time-based), or open the link from the phone:</p>
      <p className={s.secret} data-testid="totp-secret">
        {formatSecret(started.secret)}
      </p>
      <a className="text-sm text-indigo-700 underline" href={started.uri}>
        Open in the authenticator app
      </a>
      <ConfirmForm twoFactor={twoFactor} />
    </div>
  );
}
