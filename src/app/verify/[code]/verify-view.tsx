'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Loader2, ShieldCheck, ShieldX } from 'lucide-react';
import { verifyContract, type ContractVerification } from '@/api/contracts';
import VerificationBadge from '@/components/VerificationBadge';

export default function VerifyContract() {
  const { code } = useParams<{ code: string }>();
  const [data, setData] = useState<ContractVerification | null>(null);
  const [loading, setLoading] = useState(true);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    if (!code) return;
    verifyContract(code.toUpperCase())
      .then(({ data }) => setData(data.verification))
      .catch(() => setInvalid(true))
      .finally(() => setLoading(false));
  }, [code]);


  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (invalid || !data?.valid) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <ShieldX className="w-12 h-12 text-red-500 mx-auto" />
        <h1 className="mt-4 text-xl font-bold text-gray-900">Verification failed</h1>
        <p className="mt-2 text-gray-600">This code was not found in Spotena records. The document may be forged or altered.</p>
        <Link href="/" className="mt-6 inline-block text-primary-600">Back to Spotena</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3">
        <ShieldCheck className="w-10 h-10 text-green-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Authentic Spotena contract</h1>
          <p className="text-sm text-gray-600">This document is registered in Spotena&apos;s signature ledger.</p>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        <div>
          <p className="text-xs text-gray-500 uppercase">Title</p>
          <p className="font-semibold text-gray-900">{data.title}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-500 uppercase">Brand</p>
            <p>@{data.brand_username}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase">Influencer</p>
            <p>@{data.influencer_username}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase">Status</p>
            <p className="capitalize">{data.status.replace('_', ' ')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase">Released</p>
            <p>{new Date(data.released_at).toLocaleString()}</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-900 mb-2">Signature audit trail</p>
          <ul className="space-y-3">
            {data.signatures.map((s) => (
              <li key={s.id} className="flex gap-3 items-start border border-gray-100 rounded-lg p-3">
                <img src={s.signature_image_url} alt="" className="h-10 object-contain" />
                <div className="text-sm">
                  <p className="font-medium capitalize">{s.signer_role} — @{s.signer_name}</p>
                  <p className="font-mono text-xs text-gray-600">{s.signature_code}</p>
                  <p className="text-xs text-gray-500">{new Date(s.signed_at).toLocaleString()}</p>
                </div>
              </li>
            ))}
            {data.signatures.length === 0 && (
              <li className="text-sm text-gray-500">No signatures recorded yet.</li>
            )}
          </ul>
        </div>

        <VerificationBadge verificationCode={data.verification_code} documentHash={data.document_hash} />
      </div>
    </div>
  );
}
