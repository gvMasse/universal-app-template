'use client';

import { s } from '../../style';

export default function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  return (
    <div className={s.card}>
      <p role="status" className="font-medium text-emerald-700">
        Two-factor login is on.
      </p>
      <p>
        Write these recovery codes down and keep them away from this computer. Each one replaces the
        phone code once. They will not be shown again.
      </p>
      <ul className="grid grid-cols-2 gap-2 font-mono sm:grid-cols-5" data-testid="recovery-codes">
        {codes.map(code => (
          <li key={code} className="rounded bg-slate-100 px-2 py-1 text-center">
            {code}
          </li>
        ))}
      </ul>
      <button type="button" className={s.secondary} onClick={onDone}>
        I wrote them down
      </button>
    </div>
  );
}
