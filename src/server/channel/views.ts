import 'server-only';

import { and, count, eq, gte, sql } from 'drizzle-orm';

import { db } from '@/db';
import { channelPageViews, users } from '@/db/schema';
import { shouldRecordView, weekWindowStart } from '@/lib/channelViews';

/**
 * Channel page-view counter (ROADMAP Phase 3).
 *
 * Recording is fire-and-forget from the channel page: a failed insert must
 * never break the page, and it must never throw before the
 * `channel_page_views` table exists in production (the migration ships in
 * the same commit but is applied separately — see README § Database).
 * Both functions therefore swallow database errors and degrade to
 * "not recorded" / "unknown count" instead of a 500.
 */

/**
 * Records one view of `username`'s channel page, unless the viewer is the
 * owner or the username has no profile. Returns true only when a row was
 * actually inserted.
 */
export async function recordChannelView(
  username: string,
  viewerId: string | null,
): Promise<boolean> {
  try {
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(sql`lower(${users.username})`, username.toLowerCase()))
      .limit(1);
    if (!user) return false;
    if (!shouldRecordView(viewerId, user.id)) return false;

    await db.insert(channelPageViews).values({ userId: user.id });
    return true;
  } catch (error) {
    console.error('[channel-views] record failed', error);
    return false;
  }
}

/**
 * Views of `userId`'s channel in the trailing 7 days, for the owner-only
 * stat on the channel page. Returns null when the count cannot be read
 * (for example, before the migration has been applied) so the UI hides the
 * stat instead of showing a wrong zero.
 */
export async function getWeeklyChannelViews(userId: string): Promise<number | null> {
  try {
    const [row] = await db
      .select({ value: count() })
      .from(channelPageViews)
      .where(
        and(
          eq(channelPageViews.userId, userId),
          gte(channelPageViews.viewedAt, weekWindowStart()),
        ),
      );
    return row?.value ?? 0;
  } catch (error) {
    console.error('[channel-views] weekly count failed', error);
    return null;
  }
}
