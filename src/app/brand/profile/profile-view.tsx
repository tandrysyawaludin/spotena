'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { getBrandProfile, updateBrandProfile } from '@/api/brand';
import {
  brandProfileFormState,
  canSaveBrandProfile,
  completionDisplay,
} from '@/lib/brandProfileState';
import type { BrandProfile } from '@/types';

const empty: BrandProfile = {
  user_id: '', brand_name: '', legal_company_name: '', company_type: '', industry: '',
  company_description: '', website: '', phone: '', company_size: '', location: '',
  logo_url: '', contact_name: '', social_links: [], created_at: '', updated_at: '',
};

export default function BrandProfilePage() {
  const { t } = useTranslation();
  const [profile, setProfile] = useState<BrandProfile>(empty);
  const [completion, setCompletion] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  // Promise chains: setState stays in callbacks, never synchronous in effect.
  const fetchProfile = () => getBrandProfile()
    .then(({ data }) => {
      setProfile(data.profile ?? empty);
      setCompletion(data.completion ?? '');
      setLoadFailed(false);
      setHasLoaded(true);
    })
    .catch(() => setLoadFailed(true))
    .finally(() => setLoading(false));
  const load = () => { setLoading(true); void fetchProfile(); };

  useEffect(() => { void fetchProfile(); }, []);

  const formState = brandProfileFormState({ loading, loadFailed, hasLoaded });
  const completionState = completionDisplay({ formState, completion });
  const completionText = completionState.kind === 'known'
    ? completionState.completion
    : t(completionState.kind === 'loading'
      ? 'brandProfile.completionLoading'
      : 'brandProfile.completionUnknown');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSaveBrandProfile({ formState, saving })) return;
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const { data } = await updateBrandProfile(profile);
      setProfile(data.profile);
      setCompletion(data.completion ?? '');
      setMessage(t('brandProfile.saved'));
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || t('brandProfile.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const field = (name: keyof BrandProfile, label: string, required = false) => (
    <div key={name}>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        required={required}
        value={String(profile[name] ?? '')}
        onChange={(e) => setProfile((p) => ({ ...p, [name]: e.target.value }))}
        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
      />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link href="/brand/dashboard" className="text-sm text-primary-600">← {t('brandProfile.back')}</Link>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">{t('brandProfile.title')}</h1>
      <p className="text-sm text-gray-500 mt-1">{t('brandProfile.completion', { status: completionText })}</p>

      {formState === 'loading' && (
        <p className="mt-6 text-sm text-gray-500">{t('brandProfile.loading')}</p>
      )}

      {formState === 'failed' && (
        <p className="mt-6 flex flex-wrap items-center gap-3 text-sm text-red-600">
          {t('brandProfile.loadError')}
          <button type="button" onClick={() => load()} disabled={loading} className="font-semibold underline disabled:opacity-60">
            {t('brandProfile.retry')}
          </button>
        </p>
      )}

      {formState === 'ready' && (
        <form onSubmit={save} className="mt-6 space-y-4 bg-white border rounded-2xl p-6">
          {message && <p className="text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">{message}</p>}
          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          {field('brand_name', t('brandProfile.brandName'), true)}
          {field('legal_company_name', t('brandProfile.legalCompanyName'), true)}
          {field('company_type', t('brandProfile.businessType'), true)}
          {field('industry', t('brandProfile.industry'), true)}
          {field('website', t('brandProfile.website'), true)}
          {field('contact_name', t('brandProfile.contactName'), true)}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('brandProfile.companyDescription')}</label>
            <textarea
              required
              value={profile.company_description}
              onChange={(e) => setProfile((p) => ({ ...p, company_description: e.target.value }))}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm min-h-[100px]"
            />
          </div>
          {field('phone', t('brandProfile.phone'))}
          {field('company_size', t('brandProfile.companySize'))}
          {field('location', t('brandProfile.location'))}
          {field('logo_url', t('brandProfile.logoUrl'))}
          <button
            type="submit"
            disabled={!canSaveBrandProfile({ formState, saving })}
            className="w-full py-2.5 rounded-lg bg-primary-600 text-white font-semibold disabled:opacity-60"
          >
            {t(saving ? 'brandProfile.saving' : 'brandProfile.save')}
          </button>
        </form>
      )}
    </div>
  );
}
