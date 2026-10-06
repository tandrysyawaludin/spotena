import { requireAdmin } from '@/server/auth/session';
import { reviewVerification, verificationReviewSchema } from '@/server/brand/verification';
import { handle, json, parseBody } from '@/server/http';
import { parseUuidParam } from '@/server/users/params';

/**
 * POST /api/v1/admin/brand-verifications/:id/review — port of ReviewVerification.
 *
 * Reports success even when the id matches nothing, as the Go handler did:
 * the response is a plain acknowledgement, not the updated record.
 */
export const POST = handle(
  async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
    const admin = await requireAdmin();
    const { id } = await params;
    const verificationId = parseUuidParam(id);
    const body = await parseBody(request, verificationReviewSchema);

    await reviewVerification(verificationId, {
      status: body.status,
      adminNotes: body.admin_notes,
      rejectionReason: body.rejection_reason,
      reviewedBy: admin.id,
    });

    return json({ message: 'verification updated' });
  },
);
