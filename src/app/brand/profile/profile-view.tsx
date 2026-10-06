'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getBrandProfile, updateBrandProfile } from '@/api/brand';
import type { BrandProfile } from '@/types';

const empty: BrandProfile = {
  user_id: '', brand_name: '', legal_company_name: '', company_type: '', industry: '',
  company_description: '', website: '', phone: '', company_size: '', location: '',
  logo_url: '', contact_name: '', social_links: [], created_at: '', updated_at: '',
};

export default function BrandProfilePage() {
  const [profile, setProfile] = useState<BrandProfile>(empty);
  const [completion, setCompletion] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getBrandProfile()
      .then(({ data }) => {
        setProfile(data.profile ?? empty);
        setCompletion(data.completion);
      })
      .catch(() => setError('Could not load brand profile.'));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await updateBrandProfile(profile);
      setProfile(data.profile);
      setCompletion(data.completion);
      setMessage('Profile saved.');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || 'Save failed.');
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
      <Link href="/brand/dashboard" className="text-sm text-primary-600">← Dashboard</Link>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">Company Profile</h1>
      <p className="text-sm text-gray-500 mt-1">Completion: {completion}</p>
      <form onSubmit={save} className="mt-6 space-y-4 bg-white border rounded-2xl p-6">
        {message && <p className="text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">{message}</p>}
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
        {field('brand_name', 'Brand Name', true)}
        {field('legal_company_name', 'Legal Company Name', true)}
        {field('company_type', 'Business Type', true)}
        {field('industry', 'Industry', true)}
        {field('website', 'Website', true)}
        {field('contact_name', 'Contact Name', true)}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Company Description</label>
          <textarea
            required
            value={profile.company_description}
            onChange={(e) => setProfile((p) => ({ ...p, company_description: e.target.value }))}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm min-h-[100px]"
          />
        </div>
        {field('phone', 'Phone')}
        {field('company_size', 'Company Size')}
        {field('location', 'Location')}
        {field('logo_url', 'Logo URL')}
        <button type="submit" className="w-full py-2.5 rounded-lg bg-primary-600 text-white font-semibold">Save Profile</button>
      </form>
    </div>
  );
}
