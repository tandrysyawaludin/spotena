'use client';

import { useTranslation } from 'react-i18next';
import type { AccountRole } from '@/lib/accountRole';

export default function RoleToggle({
  role,
  onChange,
}: {
  role: AccountRole;
  onChange: (role: AccountRole) => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="flex rounded-lg border border-gray-200 p-1 bg-gray-50">
      {(['influencer', 'brand'] as const).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
            role === value
              ? 'bg-white text-primary-700 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          {value === 'influencer' ? t('auth.roleInfluencer') : t('auth.roleBrand')}
        </button>
      ))}
    </div>
  );
}
