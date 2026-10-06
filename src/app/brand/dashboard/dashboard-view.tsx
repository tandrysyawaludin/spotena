'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getBrandProfile } from '@/api/brand';
import { useAuth } from '@/components/auth-provider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function BrandDashboard() {
  const { user } = useAuth();
  const [completion, setCompletion] = useState('incomplete');
  const [verificationStatus, setVerificationStatus] = useState('unverified');
  const [message, setMessage] = useState('');


  useEffect(() => {
    getBrandProfile()
      .then(({ data }) => {
        setCompletion(data.completion);
        setVerificationStatus(data.verification_status);
      })
      .catch(() => {});
  }, []);

  const resend = async () => {
    setMessage('');
    if (!user?.email) {
      setMessage('Could not resend verification email.');
      return;
    }
    const { error } = await getSupabaseBrowserClient().auth.resend({
      type: 'signup',
      email: user.email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?role=brand&next=${encodeURIComponent('/brand/dashboard')}`,
      },
    });
    setMessage(error ? 'Could not resend verification email.' : 'Check your inbox for a confirmation link.');
  };

  const unverified = !user?.email_verified_at;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Brand Dashboard</h1>

      {unverified && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Verify your email to request rate cards.</p>
          <button type="button" onClick={resend} className="mt-2 text-primary-700 font-medium underline">
            Resend verification email
          </button>
          {message && <p className="mt-2">{message}</p>}
        </div>
      )}

      {completion !== 'complete' && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          Complete your company profile so influencers can evaluate your requests.
          <Link href="/brand/profile" className="ml-2 font-semibold text-primary-700">Complete Profile</Link>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <DashCard title="My Profile" desc="Company details shown to influencers" href="/brand/profile" />
        <DashCard title="Rate Card Requests" desc="Track sent requests and approved rate cards" href="/brand/requests" />
        <DashCard title="Get Verified" desc={`Status: ${verificationStatus}`} href="/brand/verification" />
      </div>
    </div>
  );
}

function DashCard({ title, desc, href }: { title: string; desc: string; href: string }) {
  return (
    <Link href={href} className="block rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:border-primary-200">
      <h2 className="font-semibold text-gray-900">{title}</h2>
      <p className="mt-1 text-sm text-gray-600">{desc}</p>
    </Link>
  );
}
