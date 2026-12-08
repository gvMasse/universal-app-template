'use client';

import { useState } from 'react';
import RecoveryCodes from './child-component/recovery-codes/component';
import Setup from './child-component/setup/component';
import TurnOff from './child-component/turn-off/component';
import { useTwoFactor } from './getter';

function Body() {
  const twoFactor = useTwoFactor();
  const [codesSeen, setCodesSeen] = useState(false);
  const codes = twoFactor.confirm.data?.recoveryCodes;
  const status = twoFactor.status.data;

  if (codes && !codesSeen) return <RecoveryCodes codes={codes} onDone={() => setCodesSeen(true)} />;
  if (!status) return <p className="text-slate-500">Loading…</p>;
  if (status.enabledAt)
    return (
      <TurnOff
        twoFactor={twoFactor}
        enabledAt={status.enabledAt}
        recoveryCodesLeft={status.recoveryCodesLeft}
      />
    );
  return <Setup twoFactor={twoFactor} />;
}

export default function AdminSecurity() {
  return (
    <section className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Account security</h1>
        <p className="text-sm text-slate-500">
          The backoffice shows personal data about every user. A password alone is not enough to
          protect it.
        </p>
      </div>
      <Body />
    </section>
  );
}
