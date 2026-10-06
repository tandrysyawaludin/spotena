import Link from 'next/link';

/**
 * The old token query (`?token=`) confirmed a brand address through
 * /auth/brand/verify-email. Supabase sends its own confirmation link to
 * /auth/callback, so this page only tells the visitor to check their inbox.
 */
export default function BrandVerifyEmailPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <h1 className="text-xl font-bold text-gray-900">Email Verification</h1>
      <p className="mt-4 text-sm text-gray-600">
        Check your inbox for a confirmation link to finish creating your brand account.
      </p>
      <Link href="/brand/dashboard" className="inline-block mt-6 text-primary-600 font-medium">
        Go to dashboard
      </Link>
    </div>
  );
}
