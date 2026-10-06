'use client';

import type { ReactNode } from 'react';

import { I18nProvider } from '@/i18n/provider';
import { AuthProvider } from '@/components/auth-provider';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <AuthProvider>{children}</AuthProvider>
    </I18nProvider>
  );
}
