'use client';

import { useEffect, useState } from 'react';
import { listEmailNotifications, type EmailNotification } from '@/api/admin';

const kindLabels: Record<string, string> = {
  new_user: 'New registration',
  video_request_creator: 'Creator: new request',
  video_request_admin: 'Admin: payment proof',
};

const statusClass: Record<string, string> = {
  sent: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  skipped: 'bg-gray-100 text-gray-700',
};

export default function AdminEmails() {
  const [items, setItems] = useState<EmailNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');


  useEffect(() => {
    listEmailNotifications({ limit: 100 })
      .then(({ data }) => setItems(data.notifications ?? []))
      .catch(() => setError('Could not load email notifications.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Email notifications</h1>
      <p className="text-gray-600 mb-8 text-sm">
        Outbound mail from <code className="text-xs bg-gray-100 px-1 rounded">notif@spotena.com</code>.
        Failed or skipped rows mean SMTP is misconfigured or unreachable.
      </p>

      {loading && <p className="text-gray-500">Loading…</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && items.length === 0 && (
        <p className="text-gray-500">No notifications logged yet.</p>
      )}

      {!loading && items.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Time</th>
                <th className="px-4 py-3 font-medium">Kind</th>
                <th className="px-4 py-3 font-medium">To</th>
                <th className="px-4 py-3 font-medium">Subject</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="px-4 py-3 whitespace-nowrap text-gray-500">
                    {new Date(row.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">{kindLabels[row.kind] ?? row.kind}</td>
                  <td className="px-4 py-3">{row.to_addr}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{row.subject}</div>
                    {row.body_preview && (
                      <div className="text-gray-500 text-xs mt-1 line-clamp-2">{row.body_preview}</div>
                    )}
                    {row.error_message && (
                      <div className="text-red-600 text-xs mt-1">{row.error_message}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusClass[row.status] ?? 'bg-gray-100'}`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
