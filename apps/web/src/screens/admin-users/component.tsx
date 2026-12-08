'use client';

import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/services/trpc';
import { formatDateTime, formatVerified } from './mapper';

const HEADERS = ['E-mail', 'Name', 'Verified', 'Items', 'Created'];

export default function AdminUsers() {
  const trpc = useTRPC();
  const { data, error } = useQuery(trpc.admin.users.queryOptions({ limit: 200 }));

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Users</h1>
      {error && (
        <p role="alert" className="text-red-600">
          {error.message}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
        <table className="w-full text-left text-sm" data-testid="users">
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
            {data?.map(user => (
              <tr key={user.id}>
                <td className="px-4 py-2 text-slate-900">{user.email}</td>
                <td className="px-4 py-2 text-slate-700">{user.name}</td>
                <td className="px-4 py-2 text-slate-700">{formatVerified(user.emailVerifiedAt)}</td>
                <td className="px-4 py-2 text-slate-700">{user.items}</td>
                <td className="px-4 py-2 text-slate-500">{formatDateTime(user.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data && !error && <p className="p-6 text-center text-slate-500">Loading…</p>}
      </div>
    </section>
  );
}
