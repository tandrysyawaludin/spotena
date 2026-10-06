import { findContractByVerificationCode, listSignatures } from '@/server/contracts/repository';
import { verificationView } from '@/server/contracts/view';
import { handle, json } from '@/server/http';

type Context = { params: Promise<{ code: string }> };

/**
 * Public contract verification — deliberately unauthenticated, so anyone
 * holding a code can confirm an agreement exists. The response is built from
 * the ContractVerification projection only; body_json, the request id and the
 * parties' user ids are not part of it.
 */
export const GET = handle(async (_request: Request, { params }: Context) => {
  const { code } = await params;
  const normalized = decodeURIComponent(code).trim().toUpperCase();
  const context = await findContractByVerificationCode(normalized);

  if (!context) {
    // The verify page keys off `valid`, which ApiError cannot carry.
    return json({ valid: false, error: 'verification code not found' }, 404);
  }

  const signatures = await listSignatures(context.row.id);
  return json({ verification: verificationView(context, signatures) });
});
