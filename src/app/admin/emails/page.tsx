import type { Metadata } from 'next';

import AdminRoute from '@/components/AdminRoute';
import { buildMetadata } from '@/lib/seo';

import EmailsView from './emails-view';

export const metadata: Metadata = buildMetadata({
  title: 'Email log',
  canonicalPath: '/admin/emails',
  index: false,
});

export default function AdminEmailsPage() {
  return (
    <AdminRoute>
      <EmailsView />
    </AdminRoute>
  );
}
