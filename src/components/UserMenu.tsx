'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  Building2,
  ChevronDown,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Mail,
  PenLine,
  Radio,
  Shield,
  User,
} from 'lucide-react';
import { useAuth } from './auth-provider';
import { getActiveRole, setActiveRole, userRoles } from '@/lib/accountRole';
import type { User as AuthUser } from '@/types';

type Props = {
  isBrand: boolean;
  onNavigate?: () => void;
};

export default function UserMenu({ isBrand, onNavigate }: Props) {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const roles = userRoles(user);
  const canSwitchRole = roles.length > 1;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  if (!user) return null;

  const close = () => {
    setOpen(false);
    onNavigate?.();
  };

  const handleLogout = async () => {
    close();
    await signOut();
    router.push('/login');
  };

  const switchRole = (role: 'brand' | 'influencer') => {
    setActiveRole(role);
    router.push(role === 'brand' ? '/brand/dashboard' : '/profile');
    close();
  };

  const initials = user.username?.slice(0, 2).toUpperCase() || 'U';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-gray-200 hover:border-primary-300 transition-colors"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {user.avatar_url ? (
          <img src={user.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover" />
        ) : (
          <span className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center">
            {initials}
          </span>
        )}
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 rounded-xl border border-gray-100 bg-white shadow-xl py-1.5 z-50"
        >
          <div className="px-3 py-2 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-900 truncate">@{user.username}</p>
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
          </div>

          {canSwitchRole && (
            <div className="px-2 py-2 border-b border-gray-100">
              <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                Workspace
              </p>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => switchRole('influencer')}
                  className={`flex-1 text-xs font-semibold py-1.5 rounded-lg transition-colors ${
                    !isBrand ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  Creator
                </button>
                <button
                  type="button"
                  onClick={() => switchRole('brand')}
                  className={`flex-1 text-xs font-semibold py-1.5 rounded-lg transition-colors ${
                    isBrand ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  Brand
                </button>
              </div>
            </div>
          )}

          <div className="py-1">
            {isBrand ? (
              <>
                <MenuLink href="/brand/dashboard" icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" onClick={close} />
                <MenuLink href="/brand/requests" icon={<FileText className="w-4 h-4" />} label="Requests" onClick={close} />
                <MenuLink href="/brand/profile" icon={<Building2 className="w-4 h-4" />} label="Brand profile" onClick={close} />
              </>
            ) : (
              <>
                <MenuLink href="/profile" icon={<User className="w-4 h-4" />} label={t('common.profile')} onClick={close} />
                <MenuLink href="/rate-cards" icon={<FileText className="w-4 h-4" />} label="Rate cards" onClick={close} />
                <MenuLink href="/rate-card-requests" icon={<Mail className="w-4 h-4" />} label="Requests" onClick={close} />
                <MenuLink href="/live" icon={<Radio className="w-4 h-4" />} label="Live" onClick={close} />
              </>
            )}
            <MenuLink href="/help" icon={<HelpCircle className="w-4 h-4" />} label="How to use" onClick={close} />
            <MenuLink href="/signatures" icon={<PenLine className="w-4 h-4" />} label="Signatures" onClick={close} />
            {user.is_admin && (
              <MenuLink href="/admin/emails" icon={<Shield className="w-4 h-4" />} label="Email log" onClick={close} />
            )}
          </div>

          <div className="border-t border-gray-100 pt-1">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {t('common.logout')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuLink({
  href,
  icon,
  label,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
    >
      {icon}
      {label}
    </Link>
  );
}

export function useNavbarBrand(user: AuthUser | null) {
  return getActiveRole(user) === 'brand';
}
