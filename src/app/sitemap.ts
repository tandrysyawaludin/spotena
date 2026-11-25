import type { MetadataRoute } from 'next';
import { desc } from 'drizzle-orm';

import { db } from '@/db';
import { users } from '@/db/schema';
import { env } from '@/lib/env';

/**
 * Dynamic sitemap, ported from internal/handler/sitemap.go.
 *
 * Every user's channel at /<username> is listed: those pages are the
 * long-tail SEO play, and they compound as the user base grows. Auth-only and
 * ephemeral routes (/login, /profile, /live/new) stay out, and robots.txt
 * blocks them as well.
 *
 * Capped at 5000 users. Past that the format has to become a sitemap index
 * with paginated children, which is well beyond current scale.
 */

export const revalidate = 3600;

const BASE = env.canonicalUrl;

const LANGUAGES = { en: '', id: '', ja: '', 'x-default': '' };

/** Same URL serves every locale, so each alternate points back at itself. */
function alternates(url: string) {
  return { languages: Object.fromEntries(Object.keys(LANGUAGES).map((l) => [l, url])) };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = (
    [
      ['/', 1.0, 'daily'],
      ['/live', 0.9, 'hourly'],
      ['/about', 0.7, 'monthly'],
      ['/rate-card-template', 0.8, 'monthly'],
      ['/rate-calculator', 0.8, 'monthly'],
      ['/rate-card-guide', 0.8, 'monthly'],
      ['/how-much-to-charge', 0.8, 'monthly'],
      ['/rate-card-screenshot', 0.8, 'monthly'],
      ['/live-chat-moderation', 0.8, 'monthly'],
      ['/harga-endorsement-instagram', 0.8, 'monthly'],
      ['/demo', 0.8, 'monthly'],
      ['/help', 0.7, 'monthly'],
      ['/legal/user-agreement', 0.3, 'yearly'],
      ['/legal/privacy', 0.3, 'yearly'],
      ['/legal/cookies', 0.3, 'yearly'],
    ] as const
  ).map(([path, priority, changeFrequency]) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
    alternates: alternates(`${BASE}${path}`),
  }));

  let channels: MetadataRoute.Sitemap = [];
  try {
    const rows = await db
      .select({ username: users.username, updatedAt: users.updatedAt })
      .from(users)
      .orderBy(desc(users.updatedAt))
      .limit(5000);

    // Channel pages have no hreflang variants — one URL serves every locale.
    channels = rows
      .filter((row) => row.username)
      .map((row) => ({
        url: `${BASE}/${row.username}`,
        lastModified: row.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));
  } catch (error) {
    // Best-effort: a crawler is better served a partial sitemap than a 500
    // it will keep retrying.
    console.error('[sitemap] could not list users', error);
  }

  return [...staticEntries, ...channels];
}
