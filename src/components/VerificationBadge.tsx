import { SITE_URL } from '@/lib/seo';

interface VerificationBadgeProps {
  verificationCode: string;
  documentHash: string;
  compact?: boolean;
}

// Visual verification strip: human-readable ID + decorative barcode derived from hash.
export default function VerificationBadge({ verificationCode, documentHash, compact }: VerificationBadgeProps) {
  const bars = documentHash.slice(0, 48).split('').map((ch, i) => {
    const n = parseInt(ch, 16);
    const w = 2 + (n % 3);
    const dark = i % 2 === 0 || n > 7;
    return { w, dark };
  });

  // Canonical host, not window.location.origin: the badge is printed and
  // shared, and a preview or localhost URL would not verify for the reader.
  const verifyUrl = `${SITE_URL}/verify/${verificationCode}`;

  return (
    <div className={`rounded-xl border border-gray-200 bg-gray-50 ${compact ? 'p-3' : 'p-4'}`}>
      <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">Spotena Verified Document</p>
      <p className="mt-1 font-mono text-sm font-bold text-gray-900">{verificationCode}</p>
      <div className="mt-3 flex items-end gap-1 h-10" aria-hidden>
        {bars.map((b, i) => (
          <div
            key={i}
            className={b.dark ? 'bg-gray-900' : 'bg-gray-300'}
            style={{ width: b.w, height: `${60 + (i % 5) * 8}%` }}
          />
        ))}
      </div>
      <p className="mt-2 text-[11px] text-gray-600 break-all">
        Verify at <a href={verifyUrl} className="text-primary-600 hover:underline">{verifyUrl}</a>
      </p>
      <p className="mt-1 text-[10px] font-mono text-gray-400 truncate" title={documentHash}>
        SHA-256: {documentHash.slice(0, 16)}…
      </p>
    </div>
  );
}
