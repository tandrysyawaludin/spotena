import type { Metadata } from 'next';

/**
 * Per-route head tags, ported from the SPA's useDocumentHead().
 *
 * The hook existed because a client-rendered SPA has to mutate document.head
 * itself. App Router resolves metadata on the server, so the same inputs now
 * produce a Metadata object a page exports instead. Route-level JSON-LD moved
 * to the <JsonLd> component, since Metadata has no slot for it.
 */

export const BRAND = 'Spotena';
export const SITE_URL = 'https://spotena.com';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-spotena.png`;
export const DEFAULT_OG_IMAGE_ALT =
  'Spotena — private rate cards for brands, and moderated chat for YouTube live.';

export type SeoLocale = 'en' | 'id' | 'ja';

export interface PageSeoOptions {
  /** Page title; the BRAND suffix is appended unless titleAsIs is true. */
  title: string;
  /** Whether to use `title` verbatim (no " — Spotena" suffix). */
  titleAsIs?: boolean;
  /** <meta name="description"> — keep ≤ 160 chars for SERP rendering. */
  description?: string;
  /** Canonical URL for this route, e.g. "/live" → https://spotena.com/live */
  canonicalPath?: string;
  /** Open Graph type — "profile" for /:username, "video.other" for live channels. */
  ogType?: 'website' | 'article' | 'profile' | 'video.other';
  /** Override the OG / Twitter image for this route. */
  image?: string;
  /** "noindex" routes (e.g. /login) should pass index=false. */
  index?: boolean;
  locale?: SeoLocale;
}

export function ogLocaleFor(locale: SeoLocale | undefined): string {
  switch (locale) {
    case 'id':
      return 'id_ID';
    case 'ja':
      return 'ja_JP';
    default:
      return 'en_US';
  }
}

export function buildTitle(title: string, titleAsIs = false): string {
  if (titleAsIs || title === BRAND) return title;
  // Idempotent: a title that already ends with the suffix keeps exactly one
  // copy. The 2026-11-10 audit found 14 routes rendering "— Spotena" twice
  // because the suffix was applied to titles that already contained it;
  // the call sites were fixed then, this guard keeps it from coming back.
  const suffix = ` — ${BRAND}`;
  const base = title.endsWith(suffix) ? title.slice(0, -suffix.length) : title;
  return `${base}${suffix}`;
}

export function buildMetadata(opts: PageSeoOptions): Metadata {
  const {
    title,
    titleAsIs = false,
    description,
    canonicalPath,
    ogType = 'website',
    image,
    index = true,
    locale,
  } = opts;

  const finalTitle = buildTitle(title, titleAsIs);
  const canonical = canonicalPath
    ? `${SITE_URL}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
    : undefined;
  const ogImage = image ?? DEFAULT_OG_IMAGE;

  const openGraph = {
    type: ogType,
    siteName: BRAND,
    title: finalTitle,
    description,
    url: canonical,
    locale: ogLocaleFor(locale),
    images: [{ url: ogImage, alt: image ? finalTitle : DEFAULT_OG_IMAGE_ALT }],
  } as Metadata['openGraph'];

  return {
    title: finalTitle,
    description,
    alternates: canonical ? { canonical } : undefined,
    robots: index
      ? {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        }
      : { index: false, follow: false },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title: finalTitle,
      description,
      images: [ogImage],
    },
  };
}

/**
 * BreadcrumbList JSON-LD helper. Pass an ordered list of
 * `{ name, path }` items; we resolve to absolute URLs and emit the
 * proper schema.org wrapper.
 */
export interface ProfilePageOptions {
  username: string;
  /** Absolute canonical channel URL, using the stored username. */
  url: string;
  description?: string;
  image?: string;
  dateCreated?: string;
}

/**
 * ProfilePage JSON-LD for a creator channel. The page and Person get stable
 * fragment IDs so search engines can tell the profile document from the
 * creator it describes; optional fields are omitted rather than emptied.
 */
export function profilePageLD(opts: ProfilePageOptions): object {
  const description = opts.description?.trim();
  const mainEntity: Record<string, unknown> = {
    '@type': 'Person',
    '@id': `${opts.url}#person`,
    name: `@${opts.username}`,
    alternateName: opts.username,
    identifier: opts.username,
    url: opts.url,
    mainEntityOfPage: { '@id': `${opts.url}#profile` },
  };
  if (description) mainEntity.description = description;
  if (opts.image) mainEntity.image = opts.image;

  const profilePage: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${opts.url}#profile`,
    url: opts.url,
    mainEntity,
  };
  if (opts.dateCreated) profilePage.dateCreated = opts.dateCreated;
  return profilePage;
}

export function breadcrumbListLD(
  items: Array<{ name: string; path: string }>,
): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path.startsWith('/') ? item.path : `/${item.path}`}`,
    })),
  };
}
