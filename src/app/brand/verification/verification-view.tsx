'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getBrandVerification, submitBrandVerification } from '@/api/brand';
import type { BrandVerification } from '@/types';

export default function BrandVerificationPage() {
  const [form, setForm] = useState<Partial<BrandVerification>>({ document_urls: [], status: 'unverified' });
  const [docs, setDocs] = useState('');
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    getBrandVerification()
      .then(({ data }) => {
        const v = data.verification ?? { document_urls: [], status: 'unverified' };
        setForm(v);
        if (Array.isArray(v.document_urls)) {
          setDocs(v.document_urls.join('\n'));
        }
      })
      .catch(() => setLoadError('Could not load verification status.'));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const urls = docs.split('\n').map((s) => s.trim()).filter(Boolean);
    try {
      const { data } = await submitBrandVerification({ ...form, document_urls: urls });
      setForm(data.verification);
      setMessage(data.message);
    } catch {
      setMessage('Submission failed.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link href="/brand/dashboard" className="text-sm text-primary-600">← Dashboard</Link>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">Get Verified</h1>
      {loadError && <p className="mt-2 text-sm text-red-600">{loadError}</p>}
      <p className="text-sm text-gray-600 mt-1">Status: {form?.status || 'unverified'}</p>
      {form?.rejection_reason && <p className="mt-2 text-sm text-red-700">Reason: {form.rejection_reason}</p>}
      <form onSubmit={submit} className="mt-6 space-y-3 bg-white border rounded-2xl p-6">
        {message && <p className="text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">{message}</p>}
        {[
          ['legal_company_name', 'Legal Company Name'],
          ['trade_name', 'Brand or Trade Name'],
          ['business_type', 'Business Type'],
          ['registered_address', 'Registered Address'],
          ['website', 'Website'],
          ['authorized_rep_name', 'Authorized Representative'],
        ].map(([k, label]) => (
          <div key={k}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
              required
              value={String(form?.[k as keyof BrandVerification] ?? '')}
              onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Document URLs (one per line)</label>
          <textarea value={docs} onChange={(e) => setDocs(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm min-h-[80px]" />
        </div>
        <button type="submit" className="w-full py-2.5 rounded-lg bg-primary-600 text-white font-semibold">Submit Verification</button>
      </form>
    </div>
  );
}
