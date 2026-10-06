import { z } from 'zod';

import { createClient } from '@/lib/supabase/server';
import { ensureProfile, loadRoles } from '@/server/auth/profile';
import { UsernameTakenError } from '@/server/auth/username';
import { badRequest, conflict, handle, json, parseBody, unauthorized } from '@/server/http';
import { toUser } from '@/server/serialize';

const bodySchema = z.object({
  role: z.enum(['influencer', 'brand']).default('influencer'),
});

/**
 * Turns a Supabase session into an application profile and grants the role
 * the user just signed in as.
 *
 * Password sign-in never passes through /auth/callback, which is the only
 * other place ensureProfile runs. Without this, logging in as a brand would
 * leave the account as influencer-only. Google and email-confirmation still
 * go through the callback; calling this afterwards is idempotent.
 */
export const POST = handle(async (request: Request) => {
  const { role } = await parseBody(request, bodySchema);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw unauthorized();

  try {
    const profile = await ensureProfile(user, role);
    return json({ user: toUser(profile, await loadRoles(profile.id)) });
  } catch (error) {
    if (error instanceof UsernameTakenError) throw conflict(error.message);
    if (error instanceof Error && error.message === 'invalid username') {
      throw badRequest(error.message);
    }
    throw error;
  }
});
