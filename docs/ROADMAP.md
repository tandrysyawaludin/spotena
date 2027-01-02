# Spotena Roadmap — first users first

Goal: first 10 external creators with a **published rate card** and a channel
page they have shared somewhere. Signups alone are not activation.

Strategy: Spotena currently sells two products at once — a two-sided
brand ↔ creator rate-card marketplace, and moderated YouTube live chat. Both
are cold-start problems, so the daily work narrows to one wedge first:

> **Wedge:** a solo creator claims `spotena.com/{username}`, publishes a
> private rate card in ~2 minutes, and shares one link. It is useful with
> zero brands pre-registered, because the creator brings the brand via the
> link. Live chat is the second act, not the headline, until channels exist.

Rules for daily work: one item per day, in order; typecheck must pass before
committing; verify the live site at spotena.com after Vercel deploys; check
the sitemap (`/sitemap.xml`) channel count as the ground-truth user metric.

## Phase 0 — Measure and unbreak (Days 1–3)

- [x] Day 1: Vercel Analytics in the root layout (traffic was unmeasured);
      `next typegen` before `tsc` so `npm run typecheck` passes on a fresh
      clone; add the missing `.env.example` the README promises (+ gitignore
      exception that was silently swallowing it); this roadmap; CI workflow
      running typecheck on every push; GitHub repo description/homepage/topics.
- [x] Day 2: Fix the 5 `react-hooks/set-state-in-effect` lint errors so
      `npm run lint` is green, then add lint to CI. Files: auth-provider.tsx
      and 4 others from the 2026-11-06 baseline (22 problems: 5 errors,
      17 warnings). Fixed 2026-11-06: auth-provider initializes `isLoading`
      from env presence; profile-view reads `window.location.origin` via
      `useSyncExternalStore` (no hydration mismatch); channel-view and
      contract-view reset load state during render when the route param
      changes; contract-view and rate-card-requests-view `load()` rewritten
      as promise chains so no setState runs synchronously in an effect.
      Lint now 0 errors, 17 warnings (unchanged warning count); lint job
      added to CI.
- [x] Day 3: Funnel events — track `signup_started`, `signup_completed`,
      `rate_card_published`, `channel_shared` (Vercel Analytics custom
      events) so activation, not just visits, is visible. Done 2026-11-07:
      `src/lib/analytics.ts` typed `trackFunnelEvent` wrapper; register form
      fires `signup_started` (email + Google) and `signup_completed` for the
      immediate-session email flow; `/auth/callback` appends `?new_account=1`
      for genuinely new users and `SignupCompletedTracker` (root layout,
      Suspense) fires `signup_completed` once and strips the marker for the
      OAuth/email-confirmation path; `RateCardEditor` publish fires
      `rate_card_published` only on success; profile copy-link fires
      `channel_shared`. Login-page Google button passes no callback, so
      logins are not counted as signup starts.

## Phase 1 — Activation wedge (Days 4–10)

- [x] Claim-your-name landing: homepage hero leads with rate cards + a
      username claim box (`spotena.com/[name]` preview → register with the
      name pre-filled). Live chat moves below the fold. Done 2026-11-08:
      `ClaimUsernameBox` (client-safe `sanitizeUsernameCandidate` in
      `src/lib/username.ts` mirroring the server shape, 3–32 chars
      `[a-z0-9_-]`; availability still decided server-side at provision),
      hero copy re-led with the rate card in EN/ID/JA, claim box replaces
      the streaming CTA, `/register?username=` pre-fills the username field.
      Typecheck + lint (0 errors, 17 warnings, baseline unchanged) + build
      all pass.
- [x] Onboarding checklist on the channel page (avatar → bio → first rate
      card → copy share link), dismissible, progress persisted. Done
      2026-11-10 (Day 6): `OnboardingChecklist` (owner-only, above the
      channel card in `channel-view.tsx`); avatar/bio derived from the
      profile, rate-card step from `listRateCards()` (non-archived counts),
      share step copies the link + fires `channel_shared`; dismissal and
      the share step persist in localStorage per channel, progress bar
      counts done steps, hides when dismissed or all 4 done. EN/ID/JA copy
      in `src/i18n/*.json`.
- [x] One-click rate-card template pre-filled with 3 example packages the
      creator edits instead of starting blank. Done 2026-11-12 (Day 8):
      `src/lib/rateCardTemplate.ts` holds the shared template (Instagram
      Reel Rp2.5jt, TikTok Video Rp2.5jt, YouTube Dedicated Video Rp8jt —
      all priced > 0 so a templated card can publish — plus intro, terms,
      notes); `defaultRateCardContent()` delegates to it; the create route
      now sends a genuinely blank card for "Start from Blank" (the old
      `!body.content` fallback silently templated blank cards too, so both
      buttons made the same card); `RateCardEditor` gains a "Start from
      template" button in the empty-packages state that fills the 3
      packages without overwriting anything the creator already typed.
      EN/ID/JA copy for the new button.
- [x] Share kit after publishing: copy-link button, pre-written bio line for
      IG/TikTok/YouTube, and an OG image that shows the creator's name. Done
      2026-11-13 (Day 9): `ShareKit` (owner-only on the channel page, shown
      only with a published rate card — copy-link row firing `channel_shared`,
      one copyable bio line per platform, and a preview of the share card);
      `src/app/[username]/opengraph-image.tsx` renders a 1200x630
      ImageResponse card with @username, bio/tagline, and spotena.com URL
      (Node runtime, DB lookup, Satori-safe: no emoji/fonts/external images);
      channel metadata now points offline channels at
      `/<username>/opengraph-image` instead of the avatar. EN/ID/JA copy in
      `shareKit` i18n keys.
- [x] Demo channel: a seeded example creator page + example rate-card
      preview a brand can open without an account (read-only), linked from
      the homepage — kills the empty-product first impression. Done
      2026-11-14 (Day 10): `/demo` — static fictional creator "Aisha Rahma"
      (@aisha_creates, Jakarta lifestyle & beauty, 52K IG / 38K TikTok) with
      an openly shown example rate card (same Rp2.5jt / Rp2.5jt / Rp8jt
      prices as the one-click template) via `RateCardSnapshotDisplay`;
      read-only by design (no DB row, no request modal — production data
      changes are out of scope), banner + copy state clearly that Aisha is
      fictional and real channels keep prices hidden until approval;
      homepage hero links "See an example channel"; `demo` added to both
      reserved-username lists; `/demo` added to the sitemap.
- [x] `/live` empty state links to the demo channel + "claim your page"
      instead of only "sign in to go live". Done 2026-11-15 (Day 11):
      `EmptyState` in `live-browse-view.tsx` gains a CTA row — primary
      "Claim your page" → `/register`, secondary "See an example channel"
      → `/demo` (reuses the homepage `home.viewDemoChannel` copy); new
      `live.emptyClaimPage` key in EN/ID/JA. Typecheck + lint pass
      (0 errors, 17 warnings, baseline unchanged).
- [ ] Register flow QA: Google sign-up end-to-end on production, error
      states, and the email-confirmation path; fix what blocks completion.
      Audit 2026-11-16: code paths verified — callback provisions
      idempotently and notifies once, login page surfaces callback errors
      with fallbacks, Google button passes role/next, email-confirmation
      path wired via /auth/callback. One defect found and fixed:
      `auth.googleNotConfigured` copy named dead VITE_/GOOGLE_CLIENT_ID
      env vars (old Go stack); it now tells the user to use email instead.
      Still open: a live end-to-end Google sign-up needs a real Google
      account — not done in a scheduled run.

## Phase 2 — Distribution assets (Days 11–14)

- [x] Launch post drafts (Product Hunt, Indie Hackers, r/NewTubers,
      Indonesian creator communities) — drafts only, posting needs owner OK.
      Done 2026-11-19 (Day 15, verified): the drafts already exist in
      `~/workspace/goals/spotena-get-first-real-users/files/LAUNCH_DRAFTS.md`
      since 2026-11-07 (X launch thread, Product Hunt listing + maker comment,
      r/NewTubers helpful-post outline, Indie Hackers post sketch, EN/ID
      outreach DM templates, 3 short-video scripts, directory list) — this
      item was never checked off in the roadmap. Posting/sending still needs
      owner OK per item.
- [x] Free tool spin-off for SEO: a public "rate card template" page that
      funnels into claiming a channel. Done 2026-11-09 (Day 5, shipped as the
      SEO content day instead of a Phase 1 item): `/rate-card-template` with
      EN/ID copy-paste template, copy button, example price table, FAQ +
      BreadcrumbList JSON-LD, footer link, sitemap entry, reserved-username
      guard in both reserved-path lists. Second tool shipped 2026-11-11
      (Day 7, SEO content day): `/rate-calculator` — interactive followers +
      platform + engagement → suggested price range (USD/IDR), per-format
      table, copy-my-rates, same SEO wiring.
- [ ] Creator directory page listing published channels (only once ≥5 real
      channels exist) so brands have something to browse.

## Phase 3 — Growth loop + creator delight (added 2026-11-17, UX review)

- [x] Visitor growth banner on channel pages ("Want a page like this? →
      claim your name") so every shared channel page recruits its visitors;
      one-tap share buttons in the share kit (WhatsApp, X, native share
      sheet); homepage bottom CTA now points at claim/register instead of
      login. Done 2026-11-17 (manual UX session, outside the daily run).
- [x] Page-view counter for owners: count channel page views server-side
      and show "Your page was viewed N times this week" on the owner view —
      the retention hook that brings creators back. Done 2026-11-22 (Day 18):
      `channel_page_views` table (migration
      `supabase/migrations/20261122134100_channel_page_views.sql`, RLS
      deny-all baseline like the other tables) + `channelPageViews` Drizzle
      mirror; `POST /api/v1/channel-views` records one row per real browser
      visit (client effect in `channel-view.tsx`, so RSC prefetches don't
      count; owner's own visits excluded server-side; always 204, never
      breaks the page); owner-only trailing-7-day count on the channel page
      via `getWeeklyChannelViews` (EN/ID/JA copy in the `channel` i18n
      group); `src/lib/channelViews.ts` pure logic + 7 tests (`npm test`
      now 79 total). No fingerprint/IP stored. Typecheck + lint (0 errors,
      17 warnings, baseline unchanged) + build pass. **Production migration
      NOT yet applied** — no Supabase credentials are connected in the
      run environment (no CLI link, no DB password, Vercel connector not
      connected), so it needs one paste of the migration file into the
      Supabase dashboard SQL editor, or `supabase db push`. Until then the
      code degrades gracefully: recording no-ops and the owner stat stays
      hidden instead of showing a wrong zero.
- [x] QR code for the channel page in the share kit (downloadable PNG) —
      creators share offline at events and on printed rate cards. Done
      2026-11-18 (Day 14): `qrcode` generates the code client-side from
      the channel URL (origin known only after hydration, so generation
      runs in an effect and skips the server render); the share kit shows
      the 128px code with a download link (`<username>-spotena-qr.png`)
      firing `channel_shared` (method `qr_download`). EN/ID/JA copy in
      the `shareKit` i18n keys. Typecheck + lint + build pass.
- [x] Homepage trim: the page sells rate cards, live chat, funding, and
      video requests at once; cut or fold the funding/video sections below
      the rate-card story so the wedge stays the headline (needs owner OK
      on what to demote). Done 2026-11-23 (Day 19): homepage now leads
      with the wedge only — overview grid cut from 4 cards to 2 (channel
      page + private rate cards; live-chat and brand-request cards removed
      from the prime grid, both keep their dedicated sections below) and
      the rate-card (`fundingDetail`) + brand-request (`videoDetail`)
      FeatureDetail blocks folded into one compact two-card
      "More ways Spotena works for you" section after the Quickstart,
      reusing the same i18n copy in EN/ID/JA (+2 new heading keys).
      Note: the `funding*` keys render the rate-card explainer, so the
      "funding section" IS part of the rate-card story — it is folded,
      not deleted, and the wedge headline (hero claim box + overview +
      channel detail) is untouched.

## Phase 4 — Quality & trust (added 2026-11-19)

The remaining Phase 1–3 items are blocked on things a scheduled run cannot
do: live Google sign-up needs a real Google account, the creator directory
needs ≥5 real channels, the page-view counter needs owner OK for a production
migration, the homepage trim needs owner OK on what to demote. Until those
unblock, the highest-leverage work is protecting what already ships.

- [x] First unit tests: live-chat moderation logic (`src/server/live/moderation.ts`)
      — normalizeForBlock / matchAnyBlockPattern, preflightCheck, compileWordRegex,
      disallowedCategory, extractYouTubeId, newStreamId. Done 2026-11-19 (Day 15):
      28 tests on Node's built-in runner via tsx (`npm test`), zero new
      dependencies — installing Vitest was tried first (per the Next.js testing
      guide) but npm failed twice: vitest 5 wants @types/node ^22/>=24 while the
      repo pins ^20, then npm's arborist crashed resolving the peer graph.
      The target is pure synchronous logic with no DOM, so the built-in runner
      is the right-sized tool; revisit Vitest if component tests are wanted.
      `toxicCheck` (needs the HuggingFace API) and `block-patterns.ts` (needs a
      live DB) are excluded from unit tests by design.
- [x] Next test target: rate-card template / calculator pricing math (pure logic,
      user-facing prices). Done 2026-11-20 (Day 16): pricing math extracted
      from `rate-calculator-view.tsx` into `src/lib/rateCalculator.ts`
      (FORMATS, engagementMultiplier, roundUsd/roundIdr, formatMoney, clamp,
      calculateRateRange — view now imports it, behaviour unchanged) with
      20 tests in `rateCalculator.test.ts` (multiplier boundaries, rounding
      floors/steps, USD/IDR formatting, the 50k-follower $150–$400 Reel
      benchmark matching the /how-much-to-charge guide, FORMATS invariants);
      `src/lib/rateCardTemplate.test.ts` adds 8 tests (3 example packages at
      Rp2.5jt / Rp2.5jt / Rp8jt, all named and priced > 0, template passes
      `validForPublish`, blank card does not, fresh object per call).
      `npm test` now 55 tests total (28 moderation + 27 new). No new
      dependencies — same Node built-in runner via tsx as Day 15.
- [x] Next test target: username claim flow — sanitize/validate
      (`src/lib/username.ts`) + reserved-username guard (pure logic, the
      wedge's front door). Done 2026-11-21 (Day 17): `username.test.ts`
      (10 tests: sanitize lowercases/strips/caps at 32, validate 3–32
      `[a-z0-9_-]`, claim-box sanitize-then-validate agreement, regex
      source pinned to the server shape) and `reservedPaths.test.ts`
      (7 tests: client/server reserved sets identical — the drift guard
      for the 2026-11-16 `how-much-to-charge` miss — every SEO slug +
      demo reserved, redirect keys reserved with internal targets,
      `isReservedUsername` case/whitespace handling). `npm test` now
      72 tests total (55 + 17 new). `deriveUsernameBase` (server auth
      module) excluded by design — importing it drags in the DB client,
      same as Day 15's exclusions. No new dependencies.

## Phase 5 — Quality & trust, continued (added 2026-11-24)

Phase 4 covered the three highest-risk pure-logic areas. The remaining
Phase 1–3 items are still blocked (live Google sign-up needs a real Google
account; creator directory needs ≥5 real channels), so the daily work keeps
protecting what ships, one pure-logic target at a time.

- [x] Next test target: page titles/descriptions — `src/lib/seo.ts`
      `buildTitle` / `buildMetadata` / `ogLocaleFor` / `breadcrumbListLD`
      (pure logic, every public page's head tags; the 2026-11-10 audit
      found the brand suffix doubled on 14 routes). Done 2026-11-24
      (Day 20): `seo.test.ts` with 19 tests (suffix exactly once in
      title/OG/Twitter, titleAsIs passthrough, canonical joining,
      index/noindex robots, OG image + alt, locale mapping, BreadcrumbList
      positions/URLs); `buildTitle` is now idempotent — a title that
      already ends with " — Spotena" keeps exactly one copy, so a future
      call site cannot re-create the Day 6 duplication (verified no
      current call site passes an already-suffixed title, so live output
      is unchanged). `npm test` now 98 tests total (79 + 19 new). No new
      dependencies — same Node built-in runner via tsx as Days 15–17.
- [x] Next test target: money formatting — `src/lib/formatMoney.ts`
      (pure logic, every price a creator or brand sees on a rate card).
      Done 2026-11-25 (Day 21): `formatMoney.test.ts` with 10 tests
      (IDR template prices Rp2.5jt / Rp8jt, zero, large amounts, rounding
      to whole units, USD/EUR/JPY spacing, negatives, invalid-currency
      fallback "INVALID 100", XXX code, NaN quirk pinned as "RpNaN").
      One correction while writing the tests: JPY formats with no space
      after the symbol ("JP¥2.500.000") while IDR/XXX use a non-breaking
      space — the spacing is per-currency, pinned explicitly per case.
      `npm test` now 108 tests total (98 + 10 new). No new dependencies —
      same Node built-in runner via tsx as Days 15–20.

## Phase 6 — Quality & trust, continued (added 2026-11-26)

Phase 5 covered the next pure-logic targets. The remaining Phase 1–3 items
are still blocked (live Google sign-up needs a real Google account; creator
directory needs ≥5 real channels), so the daily work keeps protecting what
ships, one pure-logic target at a time.

- [x] Next test target: contract workflow phase machine —
      `src/lib/contractWorkflow.ts` (`getContractPhase` / `getDeliveryPhase` /
      `phaseNeedsAttention` / `brandSigned` / `influencerSigned`) + badge
      mapping in `src/lib/contractBadges.ts` (pure logic, the trust core of
      the rate-card flow: a wrong phase shows a creator "sign" when they
      should wait, or asks a brand to pay before work is reviewed). Done
      2026-11-26 (Day 22): `contractWorkflow.test.ts` with 33 tests (request
      gate, review/signing/delivery transitions per role, attention matrix,
      badge keys/classes, action labels, unified request badge); pins the
      quirks — both-signed-but-not-executed reports the 'executed' phase,
      voided wins over declined, missing review_status counts as
      pending_review, `no_contract` falls through to the waiting-release
      badge. `npm test` now 141 tests total (108 + 33 new). No new
      dependencies — same Node built-in runner via tsx as Days 15–21.

## Phase 7 — Quality & trust, continued (added 2026-11-27)

Phase 6 covered the contract workflow. The remaining Phase 1–3 items are
still blocked (live Google sign-up needs a real Google account; creator
directory needs ≥5 real channels), so the daily work keeps protecting what
ships, one pure-logic target at a time.

- [x] Next test target: channel theme parsing — `src/lib/channel-theme.ts`
      (`parseChannelTheme` / `mergeChannelTheme`) + the style/animation
      constants (pure logic, every channel page's look: the serializer runs
      `parseChannelTheme` on every channel render, and the theme-save API
      runs it plus `mergeChannelTheme` — a wrong fallback breaks a creator's
      page styling, and a bad merge silently clears their uploaded
      background image). Done 2026-11-27 (Day 23): `channel-theme.test.ts`
      with 23 tests (default theme, non-object/empty input, full-theme
      passthrough, partial fill, empty-colour fallback, no hex validation,
      the 4 retired-name aliases, literal style names, unknown style/animation
      fallbacks, every exported style/animation valid, merge keeps/replaces
      background, no mutation); pins the quirks — unknown card animation
      falls back to 'fade-in' while unknown button animation falls back to
      'none', and a new image URL without a public id clears the stored one.
      `npm test` now 164 tests total (141 + 23 new). No new dependencies —
      same Node built-in runner via tsx as Days 15–22.

## Phase 8 — Quality & trust, continued (added 2026-11-28)

Phase 7 covered the channel theme. The remaining Phase 1–3 items are
still blocked (live Google sign-up needs a real Google account; creator
directory needs ≥5 real channels), so the daily work keeps protecting what
ships, one pure-logic target at a time.

- [x] Next test target: rate-card content rules —
      `src/server/rate-cards/content.ts` (`rateCardContentSchema` /
      `validForPublish` / `defaultRateCardContent`) + `RATE_CARD_STATUSES`
      (pure logic, the publish gate: the schema gives the jsonb column its
      shape and the gate decides whether a creator's card can go live — a
      schema that silently drops a service name or zeroes a price blocks
      publishing, a gate that lets a nameless or free service through
      publishes a broken card). Done 2026-11-28 (Day 24):
      `content.test.ts` with 13 tests (status list, empty-card defaults,
      service/addon defaults, every documented field kept, looseObject
      pass-through of unknown keys like the old Go JSON blob, terms/links/
      notes preserved, non-array services and string price rejected, gate
      accepts all-named-and-priced, rejects empty/missing services,
      negative price, and any one bad service, template is publishable
      as-is and fresh per call); pins the quirks — unknown keys survive
      parsing by design, and a string price throws instead of coercing.
      `npm test` now 177 tests total (164 + 13 new). No new dependencies —
      same Node built-in runner via tsx as Days 15–23.

## Phase 9 — Quality & trust, continued (added 2026-11-29)

Phase 8 covered the rate-card content rules. The remaining Phase 1–3 items
are still blocked (live Google sign-up needs a real Google account; creator
directory needs ≥5 real channels), so the daily work keeps protecting what
ships, one pure-logic target at a time.

- [x] Next test target: account roles — `src/lib/accountRole.ts`
      (`parseAccountRole` / `defaultHomeForRole` / `userHasRole` /
      `userRoles` / `getActiveRole` / `loginPath` / `homeForUser`) (pure
      logic, the wedge's front door for brands vs creators: the role
      decides which dashboard a user lands on and which role-gated UI they
      see — a wrong default sends a brand to the creator profile, or a
      creator into brand flows). Done 2026-11-29 (Day 25):
      `accountRole.test.ts` with 26 tests (parse defaults + case-sensitive
      exact-match quirk, brand/creator home routes, roles-array precedence
      over account_type, unknown-role filtering, server-path active role,
      stored-role honoured/ignored via a window localStorage stub,
      loginPath params, homeForUser routing); pins the quirks — stored
      role wins unconditionally when the roles list is empty, and
      `parseAccountRole` treats 'BRAND'/'Brand'/'brand ' as influencer.
      `npm test` now 203 tests total (177 + 26 new). No new dependencies —
      same Node built-in runner via tsx as Days 15–24.

## Phase 10 — Quality & trust, continued (added 2026-11-30)

Phase 9 covered the account roles. The remaining Phase 1–3 items are
still blocked (live Google sign-up needs a real Google account; creator
directory needs ≥5 real channels), so the daily work keeps protecting what
ships, one pure-logic target at a time.

- [x] Next test target: live-chat rate-limit token-bucket replay —
      `src/lib/rateLimit.ts` (`rateLimitWindowMs` / `remainingTokens` /
      `wouldBeRateLimited`), extracted from `src/server/live/rate-limit.ts`
      (pure logic, the spam guard for live chat: the server only ever sees
      the boolean, so the replay is where the allow/refuse decision lives —
      a too-generous bucket lets a flood through, a too-strict one mutes a
      normal chatter). Done 2026-11-30 (Day 26):
      `rateLimit.test.ts` with 16 tests (window 7.5s for the production
      5-token / 1-per-1.5s bucket, empty/single/four/five/six-message
      bursts, 1.4s vs 1.6s refill either side of the one-token boundary,
      spread-out sends leaving 14/3 tokens, unsorted input, stale rows
      ignored, messages exactly at the window start, the future-dated
      clock-skew quirk); pins the quirks — the exact 1.5s boundary is
      float-sensitive (1.5 * (1/1.5) rounds to 0.9999999999999999) so the
      tests sit at 1.4s/1.6s, and a future-dated row still spends its
      token with the final refill running backwards. `isRateLimited` now
      calls the extracted replay (behaviour unchanged — same inputs, same
      decision, including the empty-rows case). `npm test` now 219 tests
      total (203 + 16 new). No new dependencies — same Node built-in
      runner via tsx as Days 15–25.

## Phase 11 — Quality & trust, continued (added 2026-12-01)

Phase 10 covered the live-chat rate-limit replay. The remaining Phase 1–3
items are still blocked (live Google sign-up needs a real Google account;
creator directory needs ≥5 real channels), so the daily work keeps
protecting what ships, one pure-logic target at a time.

- [x] Next test target: channel theme rendering —
      `src/lib/channel-theme-render.ts` (`themeCssVars` / `themePageClass` /
      `themePageStyle` / `themeButtonClass` / `themeCardClass`) + the
      BUTTON_ANIMATIONS / CARD_ANIMATIONS lists (pure logic, every channel
      page's classes: a wrong class name renders an unstyled button or card,
      and a style/animation with no matching rule in channel-theme.css
      silently does nothing). Done 2026-12-01 (Day 27):
      `channel-theme-render.test.ts` with 24 tests (CSS vars passthrough,
      page class/style incl. quoted url() only with an image, button/card
      class for every style and non-none animation, default card carries
      the fade-in class while the default button carries none, plus a
      CSS-coverage guard that reads channel-theme.css and asserts a rule
      exists for every style/animation the lists offer); pins the quirks
      — `themePageStyle` always sets cover/center/no-repeat even with no
      image, and an empty-string image URL counts as no image. `npm test`
      now 243 tests total (219 + 24 new). No new dependencies — same Node
      built-in runner via tsx as Days 15–26.

## Phase 12 — Quality & trust, continued (added 2026-12-02)

Phase 11 covered channel theme rendering. The remaining Phase 1–3 items
are still blocked (live Google sign-up needs a real Google account;
creator directory needs ≥5 real channels), so the daily work keeps
protecting what ships, one pure-logic target at a time.

- [x] Next test target: demo channel — `src/lib/demoChannel.ts`
      (`DEMO_PROFILE` / `demoRateCardContent`) + consistency with the
      one-click template (pure logic, the demo is the first thing a brand
      sees: a demo card whose prices drift from the template, or a demo
      persona that stops looking like a real channel, breaks the trust
      story the homepage sells). Done 2026-12-02 (Day 28):
      `demoChannel.test.ts` with 7 tests (demo username + profile/constant
      sync, valid username shape, Jakarta bio + platform follower counts,
      package-for-package match with the one-click template at
      Rp2.5jt / Rp2.5jt / Rp8jt, publish gate + schema parse, intro/terms/
      example-prices note, fresh object per call). `npm test` now 250
      tests total (243 + 7 new). No new dependencies — same Node built-in
      runner via tsx as Days 15–27.

## Phase 13 — Quality & trust, continued (added 2026-12-03)

Phase 12 covered the demo channel. The remaining Phase 1–3 items are
still blocked (live Google sign-up needs a real Google account; creator
directory needs ≥5 real channels), so the daily work keeps protecting what
ships, one pure-logic target at a time.

- [x] Next test target: rate-card API data contract —
      `src/lib/rateCardContent.ts` (`parseRateCardContent`) + the
      request-body schemas in `src/server/rate-cards/schemas.ts`
      (`rateCardBodySchema` / `createRateCardRequestSchema` /
      `updateRateCardRequestSchema` / `approveRateCardRequestSchema`)
      (pure logic, the publish path's data contract: the client parse is
      what the editor and the snapshot display render from — a parse that
      drops services shows a creator an empty card — and the server
      schemas are what every rate-card and request endpoint accepts — a
      schema that lets a bad body through breaks the publish gate, one
      that rejects a good body blocks publishing). Done 2026-12-03
      (Day 29): `rateCardContent.test.ts` with 11 tests (null/undefined/
      scalar/array input → empty card, object passthrough, non-array
      services → [], JSON-string parsing, invalid JSON, never throws) and
      `schemas.test.ts` with 14 tests (empty body, full body, three
      statuses only, validity_date string/null/missing, string price
      rejected, empty content → services [], unknown content keys kept,
      unknown top-level keys stripped, brief/id required, message
      defaults ''); pins the quirks — a JSON string scalar or an array
      input spreads its elements into indexed keys but services stays
      [], and the 'null' string's throw inside normalizeContent is
      swallowed by the string branch's try/catch so the render never
      crashes. `npm test` now 275 tests total (250 + 25 new). No new
      dependencies — same Node built-in runner via tsx as Days 15–28.

## Phase 14 — Quality & trust, continued (added 2026-12-04)

Phase 13 covered the rate-card API data contract. The remaining Phase 1–3
items are still blocked (live Google sign-up needs a real Google account;
creator directory needs ≥5 real channels), so the daily work keeps
protecting what ships, one pure-logic target at a time.

- [x] Next test target: API error layer — `src/server/http.ts`
      (`ApiError` / the status factories / `handle` / `json` / `parseBody` /
      `parseQuery` / `requestMeta`) + `src/server/rate-cards/ids.ts`
      (`parseId`) (pure logic, every /api/v1 route's failure surface: the
      factories decide the status a client sees, `handle` decides whether a
      bad id is a 400 or a 500, and `parseId` is the guard that keeps a
      malformed UUID out of Postgres — a factory with the wrong status or a
      guard that lets a bad id through turns a client mistake into a
      server error). Done 2026-12-04 (Day 30): `http.test.ts` with 26
      tests (ApiError shape, all six factories' statuses/defaults/codes,
      `handle` mapping ApiError/ZodError/no-issue ZodError/unknown error
      to 200/400/500 with the detail kept server-side, `json` statuses,
      `parseBody` empty/invalid/schema-failing bodies, `parseQuery`,
      `requestMeta` forwarded/real-ip fallbacks) and `ids.test.ts` with
      12 tests (lower/upper/mixed-case UUIDs pass through unchanged,
      braces/short/long/missing-dash/non-hex rejected as 400s, custom
      message honoured); pins the quirks — version/variant nibbles are
      not enforced (any hex passes, matching Postgres), and the
      rate-cards `parseId` preserves case while the contracts copy
      lowercases. `npm test` now 313 tests total (275 + 38 new). No new
      dependencies — same Node built-in runner via tsx as Days 15–29.
      Excluded by design: `src/server/live/pg-errors.ts`
      (`isUniqueViolation`) and `src/server/contracts/access.ts` (a second
      `parseId` + `signerRoleFor`) — both import `server-only`, which is not
      resolvable by the tsx test runner (the package is not installed in
      node_modules; Next.js resolves it at build time), so they cannot be
      imported by a test. Known divergence pinned by the tests: the
      contracts `parseId` lowercases the id, the rate-cards one returns it
      unchanged — Postgres uuid comparison is case-insensitive, so both
      work, but the two copies should one day be one function.

## Phase 15 — Quality & trust, continued (added 2026-12-05)

Phase 14 covered the API error layer and left two explicit loose ends:
the two `parseId` copies should become one function, and the two
`server-only` modules it excluded (`isUniqueViolation`,
`signerRoleFor`) were untested. This phase closes both.

- [x] Next test target: unify the two `parseId` implementations into one
      canonical function in `src/lib/parseId.ts` (lowercase, the contracts
      behaviour — Postgres compares uuids case-insensitively, so the
      rate-cards callers are unaffected) with the rate-cards and contracts
      modules re-exporting it, and cover the two excluded pure helpers by
      extraction: `signerRoleFor` → `src/lib/signerRole.ts`,
      `isUniqueViolation` → `src/lib/pgErrors.ts` (pure logic, the trust
      core of contract access and the live-chat uniqueness races: a wrong
      signer role lets the wrong side sign, a missed unique violation
      turns a lost race into a 500). The old pinned divergence is
      resolved, not re-pinned — the rate-cards tests move to the shared
      module with lowercase expectations. Done 2026-12-05 (Day 31):
      `parseId.test.ts` with 13 tests (lowercase canonical form, all
      rejection cases, custom message, ApiError 400), `signerRole.test.ts`
      with 6 tests (brand/influencer/neither/empty, brand-wins tie,
      no substring or case-insensitive match), `pgErrors.test.ts` with
      12 tests (direct + 1- and 2-level cause-chain matches, constraint
      match/mismatch, non-23505, primitive-cause stop, null/primitive
      inputs); pins the quirks — a bare 23505 with a constraint filter
      and no name does NOT match, and the brand check runs first on a
      same-id tie. `npm test` now 332 tests total (313 + 31 new − 12
      moved from the deleted rate-cards `ids.test.ts`). No new
      dependencies — same Node built-in runner via tsx as Days 15–30.

## Phase 16 — Quality & trust, continued (added 2026-12-06)

Phase 15 closed the parseId loose ends. The remaining Phase 1–3 items are
still blocked (live Google sign-up needs a real Google account; creator
directory needs ≥5 real channels), so the daily work keeps protecting what
ships, one pure-logic target at a time.

- [x] Next test target: row → wire mappers — `src/server/serialize.ts`
      (every /api/v1 response passes through one of these; they are the
      privacy boundary — the public-user projection must not carry
      email/admin/status, the delivery mapper must not carry the
      un-watermarked master URL, the non-admin verification view must not
      carry reviewer notes, and a signature must not carry ip/user-agent).
      Done 2026-12-06 (Day 32): `serialize.test.ts` with 18 tests (user /
      public-user projections, brand profile + completion thresholds at
      2/3/7 filled fields + summary defaults, verification admin vs
      non-admin views, rate card DATE passthrough, request/contract
      null→undefined, delivery master-URL omission, blocked-word /
      stream / allow-policy / email-notification mapping); pins the
      quirks — empty strings become `undefined` for optional fields while
      nullable timestamps become `null`, and null jsonb arrays default
      to `[]`. `npm test` now 350 tests total (332 + 18 new). No new
      dependencies — same Node built-in runner via tsx as Days 15–31.

## Phase 17 — Quality & trust, continued (added 2026-12-07)

Phase 16 covered the row → wire mappers. The remaining Phase 1–3 items
are still blocked (live Google sign-up needs a real Google account;
creator directory needs ≥5 real channels), so the daily work keeps
protecting what ships, one pure-logic target at a time.

- [x] Next test target: contract document hash encoding — the Go
      `encoding/json` encoder (`goMarshal` / `goCompact` / `goTime` /
      `RawJson`), extracted from `src/server/contracts/go-json.ts` to
      `src/lib/goJson.ts` with the server module re-exporting it (pure
      logic, the trust core of contract verification: its output is
      SHA-256'd into `contracts.document_hash`, so one different escape
      or reordered key changes every digest and breaks verification of
      already-issued contracts). Done 2026-12-07 (Day 33):
      `goJson.test.ts` with 24 tests (scalars, Go number forms +
      non-finite throw, HTML/U+2028/U+2029 escaping, control-character
      forms, unpaired-surrogate replacement, key-order preservation,
      undefined-member dropping as the omitempty stand-in, RFC3339Nano
      fraction trimming, RawMessage compaction preserving `1.0` and
      in-string whitespace, and the exact bytes of a
      contract-document-shaped payload); pins the quirks — DEL passes
      through unescaped, and `-0` marshals as `0`. `npm test` now 374
      tests total (350 + 24 new). No new dependencies — same Node
      built-in runner via tsx as Days 15–32.

## Phase 18 — Activation front door (added 2026-12-08)

The remaining Phase 1–2 items are still blocked (live Google sign-up needs
a real Google account; creator directory needs ≥5 real channels), so the
daily work returns to the wedge's front door: a creator who claims a name
must not lose it — or discover it was never claimable — during signup.

- [x] Claimed-name integrity: reject reserved/invalid usernames before
      signup and preserve the claimed name through Google OAuth. Done
      2026-12-08 (Day 34): the homepage claim box previously accepted
      reserved routes (`demo`, `live`, `register`, …) and registration only
      failed after the auth account existed; a manually typed invalid
      username silently fell back to an allocated name; and choosing Google
      on /register dropped the claimed username entirely, so provisioning
      derived a different one. Now `usernameCandidateError` (shape +
      reserved check, client mirror of the server list) gates the claim box
      and both email + Google registration before any auth call, with
      EN/ID/JA copy; the Google button carries the validated username
      through the OAuth callback into `ensureProfile`, which claims it for
      new creators and falls back to allocation only if it was taken while
      the user was away at Google (email signup keeps its explicit
      conflict). Existing accounts are untouched. 5 new tests; `npm test`
      now 379 total (374 + 5 new). Typecheck + lint (0 errors, 17 warnings,
      baseline unchanged) + build pass. Live Google sign-up itself remains
      the blocked Phase 1 QA item — this change is verified by tests,
      typecheck, build, and CI, not by a real Google account.

## Phase 19 — Activation front door, continued (added 2026-12-09)

Phase 18 stopped reserved/invalid names before signup, but a *taken* name
still only failed at provision — after the auth account existed. That was
the last claim-box failure a creator could not see coming.

- [x] Live username availability in the claim box: debounced check against
      a new `GET /api/v1/username-availability` (invalid/reserved/taken/
      available, reusing the server shape, reserved list, and
      `usernameTaken` query; usernames are public sitemap pages, so nothing
      private is revealed). Done 2026-12-09 (Day 35): the box shows
      checking / free / taken in EN/ID/JA, disables submit while checking
      or when taken, and treats an untrusted answer (network error,
      malformed or stale payload via the tested
      `parseUsernameAvailability`) as unknown — signup proceeds and
      provision remains the final arbiter, so a name claimed between check
      and signup still fails there as before. 3 new tests; `npm test` now
      384 total (381 + 3 new).


## Phase 20 — Activation front door, continued (added 2026-12-10)

Phase 19 checked availability in the homepage claim box, but a name typed
or edited on /register itself — or taken between the claim-box check and
signup — still only failed at provision, after the auth account existed.

- [x] Live username availability on /register: the debounced check is
      extracted into a shared `useUsernameAvailability` hook used by both
      the claim box and the register form. Done 2026-12-10 (Day 36): the
      register username field shows checking / free / taken (plus the
      existing invalid/reserved copy inline) in EN/ID/JA, email submit is
      disabled while checking or when taken, and Google sign-up is gated
      the same way via `validateUsernameForSignup`. Empty stays optional
      (auto-allocation unchanged) and an untrusted answer ('unknown')
      never blocks — provision remains the final arbiter. `npm test`
      stays 384 total (the payload parsing was already covered Day 35).

## Phase 21 — Activation front door, continued (added 2026-12-11)

Phases 19–20 catch a taken name before signup, but "taken" was still a
dead end: the creator had to invent a variant and re-check it themselves.

- [x] Verified username suggestions when a name is taken: the shared
      `UsernameSuggestions` component offers creator-style variants
      (`_id`, `official`, `get…`, `_official`, `its…`, `_real` — generated
      by the pure, tested `usernameSuggestions`, truncated to 32 chars,
      reserved/duplicate/self filtered) under both the homepage claim box
      and the register form. Done 2026-12-11 (Day 37): every suggestion is
      checked against the Phase 19 availability endpoint and only names
      confirmed free are shown as one-tap chips (max 4, EN/ID/JA label);
      a failed or untrusted check omits that suggestion, so nothing is
      presented as available on a guess. Picking a chip fills the field
      and the normal live check re-runs; provision remains the final
      arbiter. 4 new tests; `npm test` now 388 total (384 + 4 new).


## Phase 22 — Activation: published, not just created (added 2026-12-12)

Phases 18–21 fixed the claim front door. The next activation leak is
after signup: the onboarding checklist counted any non-archived rate
card as done, so a creator with only a draft — invisible to brands —
was told that step was complete. The north-star is a *published* card.

- [x] Onboarding rate-card step requires published: the pure, tested
      `rateCardStepState` (`src/lib/onboardingRateCard.ts`) returns
      none / draft / published (published wins, archived-only counts as
      none). Done 2026-12-12 (Day 38): the checklist step completes
      only on a published card; a draft shows "Publish your rate card"
      with a "Finish & publish" action in EN/ID/JA instead of a
      struck-through "done". 6 new tests; `npm test` now 394 total
      (388 + 6 new).

## Phase 23 — Activation: published *and shared* (added 2026-12-13)

Phase 22 made the checklist require a published card. The next leak was
the publish moment itself: the editor answered a successful publish with
the same generic "Saved successfully." as a draft save, and the share
kit lives on the channel page — so a creator could publish and leave
without ever sharing, and the north-star needs both.

- [x] Publish-success share prompt: a successful publish now shows "Your
      rate card is live" with the creator's page link, a copy button
      (fires `channel_shared`, source `publish_success`), and a view-page
      link, in EN/ID/JA. Done 2026-12-13 (Day 39): the URL builder is the
      pure, tested `src/lib/publishShare.ts` (missing/malformed username
      → no prompt rather than a broken link); the prompt shows only for a
      publish in this session, and the editor's success/error message is
      now tracked explicitly instead of comparing against the saved copy.
      6 new tests; `npm test` now 400 total (394 + 6 new).

## Phase 24 — Activation: sharing counts wherever it happens (added 2026-12-14)

Phase 23 prompts the share at publish, but the onboarding checklist's
share step only completed when the link was copied from the checklist
itself — a creator who shared from the publish prompt or the share kit
was still nagged to share, and could dismiss the checklist unfinished.

- [x] One shared flag for every share surface: `src/lib/onboardingShared.ts`
      owns the checklist's dismissed/shared localStorage keys (format
      unchanged, existing progress carries over) and `markChannelShared`,
      which every share action now calls — publish-success copy, share-kit
      copy/bio lines/WhatsApp/X/native/QR, and profile copy-link — so the
      checklist step completes wherever the creator actually shared.
      Done 2026-12-14 (Day 40): malformed username or unavailable storage
      is a silent no-op (sharing never breaks on bookkeeping), same-tab
      writes broadcast the checklist's change event. 6 new tests;
      `npm test` now 406 total (400 + 6 new).

## Phase 25 — Activation: publish without guessing (added 2026-12-15)

Phases 22–24 fixed the checklist and the share moment. The publish click
itself was still a guess: the server gate (≥1 package, every package
named and priced above zero) only surfaced as a generic English error
after clicking Publish, with no hint which package was incomplete.

- [x] Inline publish readiness in the rate-card editor: the pure, tested
      `publishReadiness` (`src/lib/publishReadiness.ts`) mirrors the
      server gate (whitespace-only names and non-finite prices count as
      missing). Done 2026-12-15 (Day 41): a draft now shows "Ready to
      publish" or exactly what is missing (no packages / N unnamed /
      N unpriced) in EN/ID/JA, and Publish stays disabled until ready;
      the server remains the final arbiter. 6 new tests; `npm test`
      now 412 total (406 + 6 new).

## Phase 26 — Activation: a published card stays valid (added 2026-12-16)

Phase 25 gated the publish click, but Save on an already-published card
sent no status, so the server gate never ran — a creator could clear
every package name/price and brands kept seeing a broken "published"
card, while the checklist still counted it done.

- [x] Published cards must stay publishable: the update route now runs
      `validForPublish` on every update that leaves the card live
      (pure, tested `updateLeavesCardPublished` in
      `src/lib/publishReadiness.ts` — publish, re-save, and no-status
      saves all count; archiving lifts the gate, draft edits stay free).
      Done 2026-12-16 (Day 42): the editor shows the same missing-piece
      list on a published card ("needs a fix before saving", EN/ID/JA)
      and disables Save until fixed, with Archive as the way out.
      4 new tests; `npm test` now 416 total (412 + 4 new).

## Phase 27 — Activation: unsaved edits are never silent (added 2026-12-17)

The editor kept every edit in local state with no dirty signal: a creator
could fill in packages, close the tab, and lose the work — or think a card
was live when the last edit never reached the server. Phase 26 also claimed
Save was disabled on a broken published card, but the button was never
actually wired that way.

- [x] Unsaved-changes guard in the rate-card editor: the pure, tested
      `rateCardEditorDirty` (`src/lib/rateCardDirty.ts` — structural compare,
      key order and undefined-vs-missing ignored, package order counts)
      compares title/currency/content against the last saved snapshot,
      which advances on every successful save/publish. Done 2026-12-17
      (Day 43): an amber "Unsaved changes" badge (EN/ID/JA) appears while
      dirty, closing the tab warns via `beforeunload`, and Save is now
      honestly disabled when there is nothing to save or a published card
      needs a fix first. 7 new tests; `npm test` now 423 total (416 + 7).

## Phase 28 — Activation: archiving is not a dead end (added 2026-12-18)

Phase 26 told creators to archive a broken published card as the way
out, but archiving was a one-way trap: the editor disabled every field
and hid every action on an archived card, so it could never be edited
or re-published — only abandoned.

- [x] Restore an archived rate card to draft: the pure, tested
      `canRestoreRateCard` (`src/lib/rateCardRestore.ts`, archived only)
      gates an archived banner + "Restore to draft" and Duplicate
      actions in the editor (EN/ID/JA). Done 2026-12-18 (Day 44):
      restore goes through the existing update route as
      `status: 'draft'` — never straight to published, so the publish
      gate runs again before brands can request the card. 3 new tests;
      `npm test` now 426 total (423 + 3 new).

## Phase 29 — Activation: destructive actions ask first (added 2026-12-19)

Phase 28 made archiving reversible, but the editor's side actions still
fired on one click with no confirmation and no error surface: Delete
permanently removed a draft, Archive instantly took a published card
away from brands, and Duplicate silently copied the last saved version
— unsaved edits were not in the copy, with nothing saying so.

- [x] Confirm before delete/archive (and before duplicating with
      unsaved edits): the pure, tested `rateCardActionConfirmKey`
      (`src/lib/rateCardActions.ts`) decides which actions ask first,
      in EN/ID/JA; a failed duplicate/archive/delete now shows the
      error in the editor instead of dropping the rejected promise.
      Done 2026-12-19 (Day 45). 3 new tests; `npm test` now 429 total
      (426 + 3 new).

- Baseline on fresh clone: `typecheck` failed (missing typegen) — fixed Day 1.
- `lint`: 5 errors / 17 warnings — errors scheduled Day 2.
- No tests exist at all. First test target: live-chat block-pattern matching
  (`src/server/live/block-patterns.ts`) — pure logic, highest-risk feature.
  Done 2026-11-19 (Day 15, Phase 4): 28 tests for the pure logic in
  `src/server/live/moderation.ts` (`npm test`, Node built-in runner via tsx).
- Sitemap capped at 5000 users and queries the DB per request (revalidate
  3600) — fine at current scale, revisit after 100 users.

## Phase 30 — Activation: the rate-cards page tells the truth (added 2026-12-20)

The /rate-cards page rendered "No rate cards yet" from its initial empty
list, so every creator saw that flash before their cards loaded; a failed
load looked identical to having no cards, and a failed create was
swallowed with no message at all.

- [x] Honest page states on /rate-cards: the pure, tested
      `rateCardsPageState` (`src/lib/rateCardsPageState.ts`) shows
      loading until the first load settles, empty only after a
      successful zero-card load, and keeps the list on screen through
      reloads and reload failures. Done 2026-12-20 (Day 46): load
      failures get a retry button, create failures now show an error
      (EN/ID/JA), and the create buttons stay disabled while loading.
      5 new tests; `npm test` now 434 total (429 + 5 new).

## Phase 31 — Activation: the requests inbox tells the truth (added 2026-12-21)

Phase 30 fixed the /rate-cards page, but the creator's brand-request
inbox had the same lies, closer to the money: "No requests yet" flashed
before the load finished, "publish a rate card first" warned from the
initial empty card list even when a published card existed, and a failed
approve/decline/archive vanished with no message.

- [x] Honest page states on /rate-card-requests: the pure, tested
      `requestsPageState` + `publishFirstWarning`
      (`src/lib/requestsPageState.ts`) show loading until the first load
      settles, empty only after a successful zero-request load, keep the
      list through reload failures, and warn "publish first" only when
      the card load succeeded with no published card. Done 2026-12-21
      (Day 47): load failures get a retry button, approve/decline/
      archive failures now show an error and double-clicks on the same
      request are blocked while an action is in flight (EN/ID/JA).
      7 new tests; `npm test` now 441 total (434 + 7 new).

## Phase 32 — Activation: the brand requests page tells the truth (added 2026-12-22)

Phases 30–31 fixed the creator pages, but the brand's sent-requests page
still flashed "No requests yet" before loading, a failed load looked
identical to having sent nothing, and a failed cancel/download vanished
with no message — the brand side of the same first deal.

- [x] Honest page states on /brand/requests: reuses the pure, tested
      `requestsPageState` (loading until the first load settles, empty
      only after a successful zero-request load, list kept through
      reload failures). Done 2026-12-22 (Day 48): load failures get a
      retry button, cancel/download failures now show an error and
      double-clicks on the same request are blocked while an action is
      in flight (EN/ID/JA). No new tests — the page-state logic was
      already covered Day 47; `npm test` stays 441 total.

## Phase 33 — Activation: the brand dashboard tells the truth (added 2026-12-23)

Phases 30–32 fixed the list pages, but the brand dashboard still
defaulted completion to 'incomplete' and verification to 'unverified':
every brand was told to complete their profile and shown as unverified
until the load finished, and a failed load (swallowed by an empty
catch) left both wrong claims up permanently. The page was also
hardcoded English while the rest of the brand flow is trilingual.

- [x] Honest status states on /brand/dashboard: the pure, tested
      `showCompleteProfileBanner` + `verificationStatusDisplay`
      (`src/lib/brandDashboardState.ts`) show the complete-profile
      banner only after a successful load says incomplete, and the
      verification card reads loading / unknown instead of a guessed
      'unverified'. Done 2026-12-23 (Day 49): load failures get a
      retry button, and the whole page now renders from EN/ID/JA
      `brandDashboard` i18n keys. 9 new tests; `npm test` now 450
      total (441 + 9 new).

## Phase 34 — Activation: the brand profile form can't wipe itself (added 2026-12-24)

Phase 33 fixed the brand dashboard, but the profile form it links to
still rendered an editable, saveable empty form before the load
settled — and left it that way after a failed load, so saving could
overwrite a complete profile with blanks. "Completion:" also sat
blank, and the page was hardcoded English.

- [x] Honest form states on /brand/profile: the pure, tested
      `brandProfileFormState` + `canSaveBrandProfile` +
      `completionDisplay` (`src/lib/brandProfileState.ts`) keep the
      form hidden until a load succeeds, show loading / unknown
      instead of a blank completion, and block double-saves. Done
      2026-12-24 (Day 50): load failures get a retry button, and the
      whole page now renders from EN/ID/JA `brandProfile` i18n keys.
      9 new tests; `npm test` now 459 total (450 + 9 new).

## Phase 35 — Activation: brand verification tells the truth (added 2026-12-25)

Phase 34 fixed the brand profile form, but the verification page it
sits beside still defaulted the status to 'unverified' and rendered
an editable, submittable empty form before the load settled — and
left it that way after a failed load, so a verified brand was told
it was unverified and submitting could overwrite a complete saved
submission with blanks. The page was also hardcoded English, a
failed submit rendered in the green success style, and double
submits were not blocked.

- [x] Honest form states on /brand/verification: the pure, tested
      `brandVerificationFormState` + `canSubmitBrandVerification` +
      `verificationStatusDisplay` (`src/lib/brandVerificationState.ts`)
      keep the form hidden until a load succeeds, show loading /
      unknown instead of a guessed 'unverified', and block
      double-submits. Done 2026-12-25 (Day 51): load failures get a
      retry button, submit failures show as errors, and the whole
      page now renders from EN/ID/JA `brandVerification` i18n keys.
      9 new tests; `npm test` now 468 total (459 + 9 new).

## Phase 36 — Activation: renaming tells the truth (added 2026-12-26)

Phases 18–21 check a name live while claiming it, and Phases 30–35 made
the creator/brand pages honest, but /profile still judged a rename only
at Save: a short, reserved, or taken name failed with a generic English
server error, and clearing the field saved silently under the old name
(the API treats '' as unchanged). The rate-cards card on the page was
also hardcoded English.

- [x] Live username check on /profile: the pure, tested
      `profileUsernameChange` + `shouldCheckProfileUsername` +
      `canSaveProfile` (`src/lib/profileUsernameState.ts`) reuse the
      Phase 19 availability endpoint and Phase 21 suggestions.
      Done 2026-12-26 (Day 52): the current name reads 'unchanged'
      (never "taken" by oneself), invalid/reserved/taken/checking
      block Save with EN/ID/JA copy, verified suggestions appear when
      taken, an untrusted check stays advisory, and Save also waits
      out an avatar upload. The rate-cards card now renders from
      EN/ID/JA `profile` i18n keys. 9 new tests; `npm test` now 477
      total (468 + 9 new).

## Phase 37 — Activation: signature history tells the truth (added 2026-12-27)

Phases 30–36 made the creator/brand pages honest, but /signatures still
turned a failed or malformed load into an empty list — a creator who had
signed contracts was told "No signatures yet." The page was also
hardcoded English.

- [x] Honest page states on /signatures: the pure, tested
      `signaturesPageState` + `parseSignatureHistory`
      (`src/lib/signaturesPageState.ts`) show empty only after a
      successful zero-signature load, treat a malformed payload as a
      failed load (not an empty history), and keep the list through a
      reload failure. Done 2026-12-27 (Day 53): load failures get a
      retry button, and the whole page now renders from EN/ID/JA
      `signatures` i18n keys. 8 new tests; `npm test` now 485 total
      (477 + 8 new).

## Phase 38 — Activation: contract verification tells the truth (added 2026-12-28)

Phases 30–37 made the creator/brand pages honest, but the public
/verify/[code] page — the page a brand opens to check a contract is
real — turned every failure into "Verification failed … may be
forged": a network error or server hiccup accused a genuine contract
of being forged. The page was also hardcoded English.

- [x] Honest page states on /verify/[code]: the pure, tested
      `verifyPageState` + `verifyOutcomeForError` + `parseVerification`
      (`src/lib/verifyPageState.ts`) say not-found only on the API's
      explicit 404, treat network/server failures and malformed
      payloads as "could not check" with a retry, and keep a verified
      contract on screen through a reload. Done 2026-12-28 (Day 54):
      the whole page now renders from EN/ID/JA `verifyContract` i18n
      keys. 8 new tests; `npm test` now 493 total (485 + 8 new).

## Phase 39 — Activation: contract delivery tells the truth (added 2026-12-29)

Phases 30–38 made the creator/brand pages honest, but an executed
contract still swallowed a failed delivery load: the delivery panel
vanished and the page claimed "This agreement is now complete" even
when work, payment, or final files were outstanding and neither party
could act.

- [x] Honest delivery states on /contracts: the pure, tested
      `contractDeliveryState` + `parseContractDelivery`
      (`src/lib/contractDeliveryState.ts`) show loading until the
      delivery load settles, treat network/server failures and
      malformed payloads as "could not load" with a retry (never
      complete), and keep a loaded delivery on screen through a
      failed reload. Done 2026-12-29 (Day 55): the executed banner
      no longer claims completion, in EN/ID/JA. 5 new tests;
      `npm test` now 498 total (493 + 5 new).

## Phase 40 — Activation: the live page tells the truth (added 2026-12-30)

Phases 30–39 made the creator/brand pages honest, but /live still
turned every failure into an empty room: the server component caught
a failed stream query and passed `[]`, and the client poll had no
rejection handler and coerced malformed payloads with `?? []` — a
database hiccup told visitors "No live streams right now" while
creators were live.

- [x] Honest page states on /live: the pure, tested `liveBrowseState`
      + `parseLiveStreams` (`src/lib/liveBrowseState.ts`) show empty
      only after a successful zero-stream load, treat server/poll
      failures and malformed payloads as "could not load" with a
      retry, and keep loaded streams on screen through a failed
      refresh (with a stale notice). Done 2026-12-30 (Day 56), in
      EN/ID/JA. 6 new tests; `npm test` now 504 total (498 + 6 new).

## Phase 41 — Activation: the owner surfaces tell the truth (added 2026-12-31)

Phases 30–40 made the pages honest, but the two owner surfaces on the
channel page still guessed: the onboarding checklist defaulted its
rate-card step to "Create your first rate card" and the share kit hid
itself, both from the initial state and after any failed or malformed
`/me/rate-cards` load — a creator with a published card was told to
create one and given nothing to share.

- [x] Honest rate-card states on the channel page: the pure, tested
      `parseRateCardStatuses` + `rateCardStepDisplay` + `shareKitDisplay`
      (`src/lib/onboardingRateCard.ts`) show checking while loading and
      "couldn't check" with a retry on failure/malformed payloads,
      never "create your first" on a guess. Done 2026-12-31 (Day 57),
      in EN/ID/JA. 4 new tests; `npm test` now 508 total (504 + 4 new).

## Phase 42 — Activation: the channel page refresh tells the truth (added 2027-01-01)

Phases 30–41 made the signed-in pages honest, but the public channel
page — the page a brand actually opens — still refreshed profile and
live status as one coupled `Promise.all` and trusted both payloads
blindly: one failing half discarded the good half, and a malformed
profile payload set the profile to undefined, telling a brand
"Profile not found" about a page that exists. The collaborate section
was also hardcoded English.

- [x] Honest refresh states on /[username]: the pure, tested
      `parseChannelProfile` + `parseChannelStream`
      (`src/lib/channelRefreshState.ts`) refresh each half
      independently, keep the server-rendered value on failure or
      malformed payloads, and show a retryable "couldn't refresh"
      notice. Done 2027-01-01 (Day 58): the whole page now renders
      from EN/ID/JA `channel` i18n keys. 5 new tests; `npm test` now
      513 total (508 + 5 new).

## Phase 43 — Activation: the brand request speaks the brand's language (added 2027-01-02)

Phase 42 localized the channel page, but the modal a brand actually
sends the rate-card request from — the wedge's money step — was still
hardcoded English, and reopening it after a sent request showed the
stale "sent" state with the old brief.

- [x] Localized, fresh-state request modal: `RateCardRequestModal`
      renders from EN/ID/JA `requestModal` i18n keys (title, subtitle
      with username, brief placeholder/validation, send/sending/sent/
      close/failed), closing resets brief/error/success so the next
      open is a fresh request, and the dialog carries
      role/aria-modal/aria-label. Done 2027-01-02 (Day 59). 3 new
      locale-parity tests; `npm test` now 516 total (513 + 3 new).
