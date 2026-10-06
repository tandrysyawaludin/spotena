import type { Metadata } from 'next';

import { BrandRoute } from '@/components/RoleRoute';
import { buildMetadata } from '@/lib/seo';

import VerificationView from './verification-view';

export const metadata: Metadata = buildMetadata({
  title: 'Brand Verification — Spotena',
  canonicalPath: '/brand/verification',
  index: false,
});

export default function BrandVerificationPage() {
  return (
    <BrandRoute>
      <VerificationView />
    </BrandRoute>
  );
}
