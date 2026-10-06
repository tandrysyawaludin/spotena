import { handle, json } from '@/server/http';
import { toPublicUser } from '@/server/serialize';
import { atoi } from '@/server/users/params';
import { countInfluencers, listInfluencers } from '@/server/users/queries';

/** GET /api/v1/users — port of userHandler.ListUsers. */
export const GET = handle(async (request: Request) => {
  const params = new URL(request.url).searchParams;

  let page = atoi(params.get('page'), '1');
  let pageSize = atoi(params.get('page_size'), '20');
  if (page < 1) page = 1;
  if (pageSize < 1 || pageSize > 100) pageSize = 20;

  const rows = await listInfluencers(pageSize, (page - 1) * pageSize);
  // The Go handler swallowed a failed count and reported 0 rather than
  // failing a page that had already loaded.
  const total = await countInfluencers().catch(() => 0);

  return json({
    users: rows.map(toPublicUser),
    total,
    page,
    page_size: pageSize,
  });
});
