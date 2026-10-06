'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createRateCardRequest } from '@/api/rateCardRequests';
interface Props {
  open: boolean;
  onClose: () => void;
  influencer: { username: string };
}

export default function RateCardRequestModal({ open, onClose, influencer }: Props) {
  const router = useRouter();
  const [brief, setBrief] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const submit = async () => {
    if (!brief.trim()) {
      setError('Please describe your campaign or request.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await createRateCardRequest(influencer.username, brief.trim());
      setSuccess(true);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      if (msg?.includes('verify your email')) {
        router.push('/brand/dashboard');
      }
      setError(msg || 'Could not send request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
        <h2 className="text-xl font-bold text-gray-900">Request Rate Card</h2>
        <p className="mt-2 text-sm text-gray-600">
          Ask @{influencer.username} to share their pricing. Include campaign context so they can decide whether to approve.
        </p>

        {success ? (
          <div className="mt-6">
            <p className="text-green-700 bg-green-50 border border-green-100 rounded-lg px-4 py-3 text-sm">
              Request sent successfully.
            </p>
            <button type="button" onClick={onClose} className="mt-4 w-full py-2.5 rounded-lg bg-primary-600 text-white font-semibold">
              Close
            </button>
          </div>
        ) : (
          <>
            {error && <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
            <textarea
              className="mt-4 w-full min-h-[140px] rounded-lg border border-gray-200 px-3 py-2 text-sm"
              placeholder="Campaign brief, deliverables, timeline, budget range..."
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
            />
            <div className="mt-4 flex gap-3">
              <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-gray-200 text-gray-700">
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={submit}
                className="flex-1 py-2.5 rounded-lg bg-primary-600 text-white font-semibold disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
