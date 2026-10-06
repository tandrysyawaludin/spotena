'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { listSignatureHistory, type ContractSignature } from '@/api/contracts';

export default function SignatureHistory() {
  const [signatures, setSignatures] = useState<ContractSignature[]>([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    listSignatureHistory()
      .then(({ data }) => setSignatures(Array.isArray(data.signatures) ? data.signatures : []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Signature history</h1>
      <p className="mt-2 text-sm text-gray-600">
        Every signature you make on Spotena is recorded with a unique ID you can verify publicly.
      </p>
      <div className="mt-6 space-y-3">
        {signatures.length === 0 && <p className="text-gray-500 text-sm">No signatures yet.</p>}
        {signatures.map((s) => (
          <div key={s.id} className="bg-white border rounded-xl p-4 flex gap-4">
            <img src={s.signature_image_url} alt="" className="h-12 object-contain shrink-0" />
            <div className="min-w-0">
              <p className="font-medium text-gray-900 truncate">{s.contract_title}</p>
              <p className="text-xs font-mono text-primary-700 mt-1">{s.signature_code}</p>
              <p className="text-xs text-gray-500 mt-1">
                Contract: {s.verification_code} · {new Date(s.signed_at).toLocaleString()}
              </p>
              {s.verification_code && (
                <Link href={`/verify/${s.verification_code}`} className="text-xs text-primary-600 hover:underline mt-1 inline-block">
                  Verify document →
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
