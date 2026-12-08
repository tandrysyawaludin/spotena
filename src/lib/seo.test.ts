import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  BRAND,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  SITE_URL,
  breadcrumbListLD,
  buildMetadata,
  buildTitle,
  ogLocaleFor,
  profilePageLD,
} from './seo';

/**
 * Fourth test target in the repo (see docs/ROADMAP.md, Phase 5): the
 * per-route metadata helpers in ./seo — the title/description/OG tags every
 * public page (and every SEO content page) ships. The key user-facing
 * invariants: the brand suffix appears exactly once in every title (the
 * 2026-11-10 audit found it doubled on 14 routes), noindex routes stay
 * noindex, and canonical/OG URLs are absolute.
 */

describe('buildTitle', () => {
  it('appends " — Spotena" to a plain title', () => {
    assert.equal(buildTitle('Live channels'), 'Live channels — Spotena');
    assert.equal(
      buildTitle('Rate card template'),
      'Rate card template — Spotena',
    );
  });

  it('returns the title verbatim when titleAsIs is true', () => {
    assert.equal(
      buildTitle('Spotena — Private rate cards and moderated YouTube live chat', true),
      'Spotena — Private rate cards and moderated YouTube live chat',
    );
  });

  it('returns the brand alone unchanged, not "Spotena — Spotena"', () => {
    assert.equal(buildTitle('Spotena'), 'Spotena');
  });

  it('does not duplicate the suffix when the title already ends with it', () => {
    // The 2026-11-10 duplication bug, pinned at the source: a future call
    // site that passes an already-suffixed title must not re-create it.
    assert.equal(buildTitle('Live channels — Spotena'), 'Live channels — Spotena');
    assert.equal(
      buildTitle('About Spotena — Spotena'),
      'About Spotena — Spotena',
    );
  });

  it('still suffixes a title that merely mentions the brand mid-sentence', () => {
    // e.g. the /demo title ends with "on Spotena", not the suffix itself.
    assert.equal(
      buildTitle('Example Creator Channel — See a Rate Card on Spotena'),
      'Example Creator Channel — See a Rate Card on Spotena — Spotena',
    );
  });
});

describe('ogLocaleFor', () => {
  it('maps en/id/ja to their Open Graph locales, defaulting to en_US', () => {
    assert.equal(ogLocaleFor('en'), 'en_US');
    assert.equal(ogLocaleFor('id'), 'id_ID');
    assert.equal(ogLocaleFor('ja'), 'ja_JP');
    assert.equal(ogLocaleFor(undefined), 'en_US');
  });
});

describe('buildMetadata', () => {
  it('carries the brand exactly once in title, openGraph, and twitter titles', () => {
    const meta = buildMetadata({ title: 'Live channels' });
    assert.equal(meta.title, 'Live channels — Spotena');
    const og = meta.openGraph as { title?: string };
    const twitter = meta.twitter as { title?: string };
    assert.equal(og.title, 'Live channels — Spotena');
    assert.equal(twitter.title, 'Live channels — Spotena');
    for (const t of [meta.title, og.title, twitter.title]) {
      assert.equal((t as string).split(BRAND).length - 1, 1);
    }
  });

  it('passes a titleAsIs title through verbatim everywhere', () => {
    const meta = buildMetadata({
      title: 'Spotena — Private rate cards',
      titleAsIs: true,
    });
    assert.equal(meta.title, 'Spotena — Private rate cards');
    assert.equal(
      (meta.openGraph as { title?: string }).title,
      'Spotena — Private rate cards',
    );
    assert.equal(
      (meta.twitter as { title?: string }).title,
      'Spotena — Private rate cards',
    );
  });

  it('passes the description through to metadata, openGraph, and twitter', () => {
    const meta = buildMetadata({
      title: 'Rate card template',
      description: 'Free copy-paste rate card template for creators.',
    });
    assert.equal(
      meta.description,
      'Free copy-paste rate card template for creators.',
    );
    assert.equal(
      (meta.openGraph as { description?: string }).description,
      'Free copy-paste rate card template for creators.',
    );
    assert.equal(
      (meta.twitter as { description?: string }).description,
      'Free copy-paste rate card template for creators.',
    );
  });

  it('builds an absolute canonical URL with or without a leading slash', () => {
    const withSlash = buildMetadata({ title: 'Live', canonicalPath: '/live' });
    const withoutSlash = buildMetadata({ title: 'Live', canonicalPath: 'live' });
    assert.equal(withSlash.alternates?.canonical, `${SITE_URL}/live`);
    assert.equal(withoutSlash.alternates?.canonical, `${SITE_URL}/live`);
    assert.equal(
      (withSlash.openGraph as { url?: string }).url,
      `${SITE_URL}/live`,
    );
  });

  it('omits canonical alternates when no canonicalPath is given', () => {
    const meta = buildMetadata({ title: 'No canonical' });
    assert.equal(meta.alternates, undefined);
    assert.equal((meta.openGraph as { url?: string }).url, undefined);
  });

  it('emits index/follow robots with large previews by default', () => {
    const meta = buildMetadata({ title: 'Public page' });
    assert.deepEqual(meta.robots, {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    });
  });

  it('emits noindex/nofollow robots when index is false', () => {
    const meta = buildMetadata({ title: 'Login', index: false });
    assert.deepEqual(meta.robots, { index: false, follow: false });
  });

  it('uses the default OG image and alt when no image is given', () => {
    const meta = buildMetadata({ title: 'Some page' });
    const og = meta.openGraph as {
      images?: Array<{ url?: string; alt?: string }>;
    };
    const twitter = meta.twitter as { images?: string[] };
    assert.equal(og.images?.[0]?.url, DEFAULT_OG_IMAGE);
    assert.equal(og.images?.[0]?.alt, DEFAULT_OG_IMAGE_ALT);
    assert.deepEqual(twitter.images, [DEFAULT_OG_IMAGE]);
  });

  it('uses an image override and the page title as its alt text', () => {
    const meta = buildMetadata({
      title: 'Rate card template',
      image: `${SITE_URL}/rate-card-template/opengraph-image`,
    });
    const og = meta.openGraph as {
      images?: Array<{ url?: string; alt?: string }>;
    };
    const twitter = meta.twitter as { images?: string[] };
    assert.equal(
      og.images?.[0]?.url,
      `${SITE_URL}/rate-card-template/opengraph-image`,
    );
    assert.equal(og.images?.[0]?.alt, 'Rate card template — Spotena');
    assert.deepEqual(twitter.images, [
      `${SITE_URL}/rate-card-template/opengraph-image`,
    ]);
  });

  it('passes ogType through, defaulting to website', () => {
    const def = buildMetadata({ title: 'Page' });
    assert.equal((def.openGraph as { type?: string }).type, 'website');
    const article = buildMetadata({ title: 'Guide', ogType: 'article' });
    assert.equal((article.openGraph as { type?: string }).type, 'article');
  });

  it('maps the locale to the Open Graph locale', () => {
    const meta = buildMetadata({ title: 'Page', locale: 'id' });
    assert.equal((meta.openGraph as { locale?: string }).locale, 'id_ID');
  });
});

describe('profilePageLD', () => {
  it('links the ProfilePage and Person with stable fragment IDs', () => {
    const ld = profilePageLD({
      username: 'aisha_creates',
      url: `${SITE_URL}/aisha_creates`,
      description: '  Jakarta lifestyle creator  ',
      image: 'https://example.com/avatar.png',
      dateCreated: '2026-12-08T00:00:00.000Z',
    }) as {
      '@id'?: string;
      url?: string;
      dateCreated?: string;
      mainEntity?: Record<string, unknown>;
    };
    assert.equal(ld['@id'], `${SITE_URL}/aisha_creates#profile`);
    assert.equal(ld.url, `${SITE_URL}/aisha_creates`);
    assert.equal(ld.dateCreated, '2026-12-08T00:00:00.000Z');
    assert.deepEqual(ld.mainEntity, {
      '@type': 'Person',
      '@id': `${SITE_URL}/aisha_creates#person`,
      name: '@aisha_creates',
      alternateName: 'aisha_creates',
      identifier: 'aisha_creates',
      url: `${SITE_URL}/aisha_creates`,
      mainEntityOfPage: { '@id': `${SITE_URL}/aisha_creates#profile` },
      description: 'Jakarta lifestyle creator',
      image: 'https://example.com/avatar.png',
    });
  });

  it('omits empty optional fields instead of emitting blanks', () => {
    const ld = profilePageLD({
      username: 'aisha_creates',
      url: `${SITE_URL}/aisha_creates`,
      description: '   ',
    }) as { dateCreated?: string; mainEntity?: Record<string, unknown> };
    assert.equal('dateCreated' in ld, false);
    assert.equal('description' in (ld.mainEntity ?? {}), false);
    assert.equal('image' in (ld.mainEntity ?? {}), false);
  });
});

describe('breadcrumbListLD', () => {
  it('emits a BreadcrumbList with 1-based positions and absolute URLs', () => {
    const ld = breadcrumbListLD([
      { name: 'Home', path: '/' },
      { name: 'Rate card template', path: '/rate-card-template' },
    ]) as {
      '@type'?: string;
      itemListElement?: Array<{
        '@type'?: string;
        position?: number;
        name?: string;
        item?: string;
      }>;
    };
    assert.equal(ld['@type'], 'BreadcrumbList');
    assert.equal(ld.itemListElement?.length, 2);
    assert.deepEqual(ld.itemListElement?.[0], {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${SITE_URL}/`,
    });
    assert.deepEqual(ld.itemListElement?.[1], {
      '@type': 'ListItem',
      position: 2,
      name: 'Rate card template',
      item: `${SITE_URL}/rate-card-template`,
    });
  });

  it('joins paths without a leading slash', () => {
    const ld = breadcrumbListLD([{ name: 'Live', path: 'live' }]) as {
      itemListElement?: Array<{ item?: string }>;
    };
    assert.equal(ld.itemListElement?.[0]?.item, `${SITE_URL}/live`);
  });
});
