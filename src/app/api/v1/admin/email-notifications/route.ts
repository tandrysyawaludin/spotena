import { desc } from 'drizzle-orm';

import { db } from '@/db';
import { emailNotifications } from '@/db/schema';
import { requireAdmin } from '@/server/auth/session';
import { handle, json } from '@/server/http';
import { toEmailNotification } from '@/server/serialize';
import { atoi } from '@/server/users/params';

/** GET /api/v1/admin/email-notifications — port of adminEmailHandler.ListNotifications. */
export const GET = handle(async (request: Request) => {
  await requireAdmin();

  const params = new URL(request.url).searchParams;
  let limit = atoi(params.get('limit'), '50');
  let offset = atoi(params.get('offset'), '0');
  if (limit <= 0 || limit > 200) limit = 50;
  if (offset < 0) offset = 0;

  const rows = await db
    .select()
    .from(emailNotifications)
    .orderBy(desc(emailNotifications.createdAt))
    .limit(limit)
    .offset(offset);

  return json({ notifications: rows.map(toEmailNotification) });
});
