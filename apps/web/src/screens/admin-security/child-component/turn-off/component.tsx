'use client';

import { useState } from 'react';
import { formatEnabledAt, getCodeError } from '../../mapper';
import type { TwoFactor } from '../../getter';
import { s } from '../../style';

export default function TurnOff({
  twoFactor,
  enabledAt,
  recoveryCodesLeft
}: {
  twoFactor: TwoFactor;
  enabledAt: Date;
  recoveryCodesLeft: number;
}) {
  const [code, setCode] = useState('');
  const error = getCodeError(twoFactor.disable.error?.message);
  return (
    <div className={s.card}>
      <p data-testid="totp-status">
        On since {formatEnabledAt(enabledAt)}. Recovery codes left: {recoveryCodesLeft}.
      </p>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={event => {
          event.preventDefault();
          twoFactor.disable.mutate({ code });
        }}
      >
        <label className={s.label}>
          <span>Code to turn off</span>
          <input
            className={s.input}
            autoComplete="one-time-code"
            value={code}
            onChange={event => setCode(event.target.value)}
          />
        </label>
        <button type="submit" className={s.secondary} disabled={twoFactor.disable.isPending}>
          Turn off
        </button>
        {error && (
          <p role="alert" className={`${s.error} w-full`}>
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
