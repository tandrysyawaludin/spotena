'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import SpotenaLogo from './SpotenaLogo';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-gray-100 bg-white mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2">
              <SpotenaLogo size={28} />
              <span className="font-bold text-gray-900">{t('common.appName')}</span>
            </div>
            <p className="mt-3 text-sm text-gray-500 max-w-xs leading-relaxed">
              {t('footer.tagline')}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500">{t('footer.product')}</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/live" className="text-gray-700 hover:text-primary-700">{t('footer.browseLive')}</Link></li>
              <li><Link href="/about" className="text-gray-700 hover:text-primary-700">{t('footer.about')}</Link></li>
              <li><Link href="/help" className="text-gray-700 hover:text-primary-700">{t('footer.helpCenter')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500">{t('footer.resources')}</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/rate-card-template" className="text-gray-700 hover:text-primary-700">{t('footer.rateCardTemplate')}</Link></li>
              <li><Link href="/rate-calculator" className="text-gray-700 hover:text-primary-700">{t('footer.rateCardCalculator')}</Link></li>
              <li><Link href="/rate-card-guide" className="text-gray-700 hover:text-primary-700">{t('footer.rateCardGuide')}</Link></li>
              <li><Link href="/how-much-to-charge" className="text-gray-700 hover:text-primary-700">{t('footer.howMuchToCharge')}</Link></li>
              <li><Link href="/rate-card-screenshot" className="text-gray-700 hover:text-primary-700">{t('footer.rateCardScreenshot')}</Link></li>
              <li><Link href="/live-chat-moderation" className="text-gray-700 hover:text-primary-700">{t('footer.liveChatModeration')}</Link></li>
              <li><Link href="/harga-endorsement-instagram" className="text-gray-700 hover:text-primary-700">{t('footer.hargaEndorsementInstagram')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500">{t('footer.legal')}</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/legal/user-agreement" className="text-gray-700 hover:text-primary-700">{t('footer.terms')}</Link></li>
              <li><Link href="/legal/privacy" className="text-gray-700 hover:text-primary-700">{t('footer.privacy')}</Link></li>
              <li><Link href="/legal/cookies" className="text-gray-700 hover:text-primary-700">{t('footer.cookies')}</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-100 text-xs text-gray-400 flex flex-col sm:flex-row justify-between gap-2">
          <span>© {new Date().getFullYear()} Spotena. {t('footer.allRightsReserved')}</span>
          <span>{t('footer.madeWith')}</span>
        </div>
      </div>
    </footer>
  );
}
