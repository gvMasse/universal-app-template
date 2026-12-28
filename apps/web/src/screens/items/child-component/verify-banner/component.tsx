'use client';

import { useState } from 'react';
import { readApiError } from '@app/api/shared';
import { getErrorText } from '../../mapper';
import { useVerifyEmail } from '../../setter';
import { s } from '../../style';

export default function VerifyBanner({ email }: { email: string }) {
  const [code, setCode] = useState('');
  const { verify, resend } = useVerifyEmail();
  const failure = verify.error ?? resend.error;

  return (
    <form
      className={s.notice}
      onSubmit={event => {
        event.preventDefault();
        verify.mutate({ code });
      }}
    >
      <p>Confirm your e-mail: we sent a 6-digit code to {email}.</p>
      <div className="flex flex-wrap items-center gap-3">
        <input
          aria-label="Verification code"
          inputMode="numeric"
          autoComplete="one-time-code"
          className={`${s.input} w-36 bg-card text-ink`}
          value={code}
          onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
        />
        <button type="submit" className={s.primary} disabled={verify.isPending}>
          Confirm
        </button>
        <button type="button" className={s.link} onClick={() => resend.mutate()}>
          {resend.isSuccess ? 'Code sent' : 'Send a new code'}
        </button>
      </div>
      {failure && (
        <p role="alert" className={s.error}>
          {getErrorText(readApiError(failure))}
        </p>
      )}
    </form>
  );
}
