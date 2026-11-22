-- Channel page views (ROADMAP Phase 3, Day 18).
--
-- One row per real browser visit to /<username>, recorded server-side by
-- POST /api/v1/channel-views. The owner sees "Your page was viewed N times
-- this week" on their own channel page; the owner's own visits are never
-- recorded. No fingerprint or IP is stored — a count is all the feature
-- needs, and anything more would be tracking data with no retention story.
--
-- RLS follows the repo baseline (deny-all, no policy): application queries
-- run over the direct Postgres connection, which is not subject to RLS.

create table public.channel_page_views (
    id         uuid primary key default gen_random_uuid(),
    user_id    uuid not null references public.users (id) on delete cascade,
    viewed_at  timestamptz not null default now()
);

create index channel_page_views_user_viewed_idx
    on public.channel_page_views (user_id, viewed_at desc);

alter table public.channel_page_views enable row level security;
