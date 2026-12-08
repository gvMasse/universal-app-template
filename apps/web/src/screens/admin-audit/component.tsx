'use client';

import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/services/trpc';
import { formatDateTime } from '@/screens/admin-users/mapper';
import { formatAction, formatDetails } from './mapper';

const HEADERS = ['When', 'Who', 'Action', 'Target', 'Details', 'IP'];

export default function AdminAudit() {
  const trpc = useTRPC();
  const { data, error } = useQuery(trpc.admin.audit.queryOptions({ limit: 200 }));

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Journal</h1>
        <p className="text-sm text-slate-500">Backoffice sign-ins and changes, newest first.</p>
      </div>
      {error && (
        <p role="alert" className="text-red-600">
          {error.message}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
        <table className="w-full text-left text-sm" data-testid="audit-log">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              {HEADERS.map(header => (
                <th key={header} className="px-4 py-3 font-medium">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data?.map(row => (
              <tr key={row.id}>
                <td className="px-4 py-2 text-slate-500">{formatDateTime(row.at)}</td>
                <td className="px-4 py-2 text-slate-700">{row.adminEmail}</td>
                <td className="px-4 py-2 font-medium text-slate-900">{formatAction(row.action)}</td>
                <td className="px-4 py-2 font-mono text-slate-600">{row.target ?? '—'}</td>
                <td className="px-4 py-2 text-slate-600">{formatDetails(row.details) || '—'}</td>
                <td className="px-4 py-2 text-slate-500">{row.ip ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data && !error && <p className="p-6 text-center text-slate-500">Loading…</p>}
      </div>
    </section>
  );
}
