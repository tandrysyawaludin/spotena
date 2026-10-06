'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from './auth-provider';
import LanguageSwitcher from './LanguageSwitcher';
import UserMenu, { useNavbarBrand } from './UserMenu';
import SpotenaLogo from './SpotenaLogo';
import { setActiveRole, userRoles } from '@/lib/accountRole';

const MARKETING_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/help', label: 'Learn' },
  { href: '/live', label: 'Live' },
];

export default function Navbar() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isBrand = useNavbarBrand(user);
  const roles = userRoles(user);
  const canSwitchRole = roles.length > 1;
  const isHome = pathname === '/';

  const switchRole = (role: 'brand' | 'influencer') => {
    setActiveRole(role);
    setMobileOpen(false);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <SpotenaLogo size={32} />
            <span className="text-lg font-extrabold text-gray-900 hidden sm:inline tracking-tight">
              {t('common.appName')}
            </span>
          </Link>

          {isHome && !user && (
            <div className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
              {MARKETING_LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50"
                >
                  {label}
                </Link>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            {user ? (
              <UserMenu isBrand={isBrand} />
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                  {t('common.login')}
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-semibold bg-primary-600 text-white px-4 py-2 rounded-full hover:bg-primary-700 transition-colors"
                >
                  {t('common.signUp')}
                </Link>
              </>
            )}
            <button
              type="button"
              className="md:hidden p-2 text-gray-600"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3">
          <div className="pb-2 sm:hidden">
            <LanguageSwitcher />
          </div>
          {!user && MARKETING_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 text-gray-700 font-medium"
            >
              {label}
            </Link>
          ))}
          {user && canSwitchRole && (
            <div className="flex gap-1 mb-3 p-1 rounded-lg border border-gray-200">
              <button
                type="button"
                onClick={() => switchRole('influencer')}
                className={`flex-1 text-xs font-semibold py-2 rounded-md ${!isBrand ? 'bg-primary-600 text-white' : 'text-gray-600'}`}
              >
                Creator
              </button>
              <button
                type="button"
                onClick={() => switchRole('brand')}
                className={`flex-1 text-xs font-semibold py-2 rounded-md ${isBrand ? 'bg-primary-600 text-white' : 'text-gray-600'}`}
              >
                Brand
              </button>
            </div>
          )}
          {user && (
            <p className="text-xs text-gray-400 mb-2">
              Open the account menu (avatar) for profile, requests, and settings.
            </p>
          )}
        </div>
      )}
    </nav>
  );
}
