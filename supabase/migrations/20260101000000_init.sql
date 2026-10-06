-- Spotena schema, consolidated from the Go service's 12 golang-migrate files.
--
-- Two deliberate departures from the Go baseline:
--
-- 1. Identity is rebased onto Supabase Auth. public.users is now a profile
--    table keyed by auth.users(id). Columns that Supabase Auth owns —
--    password_hash, google_id — are gone; email_verified_at is mirrored from
--    auth.users.email_confirmed_at by the app on each sign-in (see
--    src/server/auth/profile.ts) so application queries keep reading one table.
--
-- 2. Live chat is durable. The Go service kept rooms, chat history, block
--    patterns and allow policy in process memory (internal/live). Vercel's
--    functions have no shared memory between invocations, so that state moves
--    into live_streams / live_messages / live_block_patterns.
--
-- Dropped: creator_funding and video_requests (migrations 2-4). The Go router
-- exposed no routes for them and the SPA redirected /video-requests away.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------------

create table public.users (
    id                uuid primary key references auth.users (id) on delete cascade,
    email             varchar(255) unique not null,
    username          varchar(255) unique not null,
    avatar_url        text        not null default '',
    bio               text        not null default '',
    account_type      varchar(20) not null default 'influencer',
    account_status    varchar(20) not null default 'active',
    contact_name      text        not null default '',
    email_verified_at timestamptz,
    is_admin          boolean     not null default false,
    channel_theme     jsonb       not null default '{}'::jsonb,
    created_at        timestamptz not null default now(),
    updated_at        timestamptz not null default now(),
    constraint users_account_type_check
        check (account_type in ('influencer', 'brand')),
    constraint users_account_status_check
        check (account_status in ('unverified', 'active', 'suspended', 'rejected'))
);

-- Channel URLs are /:username and matched case-insensitively by the Go
-- handlers. Usernames are stored lowercased; this index enforces that no two
-- differ only by case.
create unique index users_username_lower_idx on public.users (lower(username));

create table public.user_roles (
    user_id    uuid not null references public.users (id) on delete cascade,
    role       text not null check (role in ('influencer', 'brand')),
    created_at timestamptz not null default now(),
    primary key (user_id, role)
);

create index idx_user_roles_role on public.user_roles (role);

-- ---------------------------------------------------------------------------
-- Brands
-- ---------------------------------------------------------------------------

create table public.brand_profiles (
    user_id             uuid primary key references public.users (id) on delete cascade,
    brand_name          text  not null default '',
    legal_company_name  text  not null default '',
    company_type        text  not null default '',
    industry            text  not null default '',
    company_description text  not null default '',
    website             text  not null default '',
    phone               text  not null default '',
    company_size        text  not null default '',
    location            text  not null default '',
    logo_url            text  not null default '',
    contact_name        text  not null default '',
    social_links        jsonb not null default '[]'::jsonb,
    created_at          timestamptz not null default now(),
    updated_at          timestamptz not null default now()
);

create table public.brand_verifications (
    id                  uuid primary key default gen_random_uuid(),
    user_id             uuid not null references public.users (id) on delete cascade,
    status              varchar(30) not null default 'unverified',
    legal_company_name  text not null default '',
    trade_name          text not null default '',
    business_type       text not null default '',
    registered_address  text not null default '',
    website             text not null default '',
    authorized_rep_name text not null default '',
    company_reg_number  text not null default '',
    nib                 text not null default '',
    tax_id              text not null default '',
    phone               text not null default '',
    notes               text not null default '',
    document_urls       jsonb not null default '[]'::jsonb,
    admin_notes         text not null default '',
    rejection_reason    text not null default '',
    reviewed_by         uuid references public.users (id),
    reviewed_at         timestamptz,
    created_at          timestamptz not null default now(),
    updated_at          timestamptz not null default now(),
    constraint brand_verifications_status_check check (
        status in ('unverified', 'pending_review', 'needs_more_info',
                   'verified', 'rejected', 'suspended')
    )
);

create unique index brand_verifications_user_idx on public.brand_verifications (user_id);

-- ---------------------------------------------------------------------------
-- Rate cards
-- ---------------------------------------------------------------------------

create table public.rate_cards (
    id              uuid primary key default gen_random_uuid(),
    influencer_id   uuid not null references public.users (id) on delete cascade,
    title           text not null,
    currency        varchar(10) not null default 'IDR',
    status          varchar(20) not null default 'draft',
    content         jsonb not null default '{}'::jsonb,
    cover_image_url text not null default '',
    validity_date   date,
    share_count     int  not null default 0,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now(),
    constraint rate_cards_status_check
        check (status in ('draft', 'published', 'archived'))
);

create index rate_cards_influencer_idx on public.rate_cards (influencer_id);

create table public.rate_card_requests (
    id                     uuid primary key default gen_random_uuid(),
    brand_id               uuid not null references public.users (id) on delete cascade,
    influencer_id          uuid not null references public.users (id) on delete cascade,
    status                 varchar(20) not null default 'pending',
    campaign_brief         text not null default '',
    influencer_message     text not null default '',
    rate_card_id           uuid references public.rate_cards (id),
    rate_card_snapshot     jsonb,
    archived_by_influencer boolean not null default false,
    archived_by_brand      boolean not null default false,
    created_at             timestamptz not null default now(),
    updated_at             timestamptz not null default now(),
    constraint rate_card_requests_status_check
        check (status in ('pending', 'approved', 'rejected', 'cancelled'))
);

create index rate_card_requests_brand_idx on public.rate_card_requests (brand_id);
create index rate_card_requests_influencer_idx on public.rate_card_requests (influencer_id);

-- ---------------------------------------------------------------------------
-- Contracts
-- ---------------------------------------------------------------------------

create table public.contracts (
    id                   uuid primary key default gen_random_uuid(),
    rate_card_request_id uuid not null unique references public.rate_card_requests (id) on delete cascade,
    verification_code    varchar(32) not null unique,
    status               varchar(32) not null default 'released',
    title                text  not null,
    body_json            jsonb not null,
    document_hash        char(64) not null,
    released_by          uuid not null references public.users (id),
    released_at          timestamptz not null default now(),
    executed_at          timestamptz,
    review_status        varchar(32) not null default 'pending_review',
    review_message       text,
    reviewed_at          timestamptz,
    reviewed_by          uuid references public.users (id),
    created_at           timestamptz not null default now(),
    updated_at           timestamptz not null default now()
);

create index contracts_verification_code_idx on public.contracts (verification_code);
create index contracts_status_idx on public.contracts (status);
create index contracts_review_status_idx on public.contracts (review_status);

create table public.contract_signatures (
    id                  uuid primary key default gen_random_uuid(),
    contract_id         uuid not null references public.contracts (id) on delete cascade,
    signer_id           uuid not null references public.users (id),
    signer_role         varchar(16) not null check (signer_role in ('brand', 'influencer')),
    signature_code      varchar(32) not null unique,
    signature_image_url text not null,
    content_hash        char(64) not null,
    signed_at           timestamptz not null default now(),
    ip_address          text,
    user_agent          text,
    created_at          timestamptz not null default now(),
    unique (contract_id, signer_role)
);

create index contract_signatures_signer_idx on public.contract_signatures (signer_id);
create index contract_signatures_contract_idx on public.contract_signatures (contract_id);

create table public.contract_deliveries (
    id                      uuid primary key default gen_random_uuid(),
    contract_id             uuid not null unique references public.contracts (id) on delete cascade,
    status                  varchar(32) not null default 'pending_submission',
    work_type               varchar(16) not null default 'image',
    title                   text not null default '',
    original_public_id      text,
    original_url            text,
    preview_url             text,
    final_url               text,
    preview_message         text,
    brand_feedback          text,
    payment_proof_url       text,
    payment_proof_public_id text,
    submitted_at            timestamptz,
    preview_accepted_at     timestamptz,
    payment_submitted_at    timestamptz,
    payment_confirmed_at    timestamptz,
    completed_at            timestamptz,
    created_at              timestamptz not null default now(),
    updated_at              timestamptz not null default now(),
    constraint contract_deliveries_status_check check (
        status in ('pending_submission', 'preview_submitted', 'preview_accepted',
                   'payment_submitted', 'payment_confirmed', 'completed')
    ),
    constraint contract_deliveries_work_type_check
        check (work_type in ('image', 'video', 'file'))
);

create index contract_deliveries_status_idx on public.contract_deliveries (status);

-- ---------------------------------------------------------------------------
-- Moderation
-- ---------------------------------------------------------------------------

create table public.blocked_words (
    id            uuid primary key default gen_random_uuid(),
    word          text not null,
    scope         text not null check (scope in ('global', 'influencer')),
    influencer_id uuid references public.users (id) on delete cascade,
    created_by    uuid references public.users (id) on delete set null,
    created_at    timestamptz not null default now(),
    constraint blocked_words_influencer_scope check (
        (scope = 'global' and influencer_id is null)
        or (scope = 'influencer' and influencer_id is not null)
    )
);

create unique index blocked_words_global_unique
    on public.blocked_words (lower(word)) where scope = 'global';
create unique index blocked_words_influencer_unique
    on public.blocked_words (influencer_id, lower(word)) where scope = 'influencer';
create index idx_blocked_words_influencer
    on public.blocked_words (influencer_id) where scope = 'influencer';

-- ---------------------------------------------------------------------------
-- Live streaming
--
-- Replaces internal/live's in-memory Manager. A stream row is the room; the
-- Go code's per-room block list and allow policy become columns and a child
-- table so any function invocation can rebuild room state.
-- ---------------------------------------------------------------------------

create table public.live_streams (
    id               varchar(12) primary key,
    host_id          uuid not null references public.users (id) on delete cascade,
    title            text not null default '',
    description      text not null default '',
    youtube_video_id varchar(16) not null,
    status           varchar(16) not null default 'live',
    -- AllowPolicy from internal/live/room.go, flattened. All-true is the
    -- all-permissive default a freshly created room starts with.
    allow_alphabet   boolean not null default true,
    allow_numeric    boolean not null default true,
    allow_symbol     boolean not null default true,
    allow_emoji      boolean not null default true,
    started_at       timestamptz not null default now(),
    ended_at         timestamptz,
    created_at       timestamptz not null default now(),
    updated_at       timestamptz not null default now(),
    constraint live_streams_status_check check (status in ('live', 'ended'))
);

-- The Go Manager rejected a second CreateStream from a host that already had
-- a live stream; this index enforces the same invariant in the database.
create unique index live_streams_one_live_per_host
    on public.live_streams (host_id) where status = 'live';
create index live_streams_status_started_idx
    on public.live_streams (status, started_at desc);

create table public.live_block_patterns (
    id             uuid primary key default gen_random_uuid(),
    stream_id      varchar(12) not null references public.live_streams (id) on delete cascade,
    pattern        text not null,
    -- Normalised form used for matching and de-duplication.
    normalized     text not null,
    contributor_id uuid references public.users (id) on delete set null,
    contributor_username text not null default '',
    is_host        boolean not null default false,
    created_at     timestamptz not null default now()
);

create unique index live_block_patterns_unique
    on public.live_block_patterns (stream_id, normalized);
create index live_block_patterns_stream_idx
    on public.live_block_patterns (stream_id);

create table public.live_messages (
    id         bigserial primary key,
    stream_id  varchar(12) not null references public.live_streams (id) on delete cascade,
    user_id    uuid references public.users (id) on delete set null,
    username   text not null,
    avatar_url text not null default '',
    is_host    boolean not null default false,
    text       text not null,
    created_at timestamptz not null default now()
);

create index live_messages_stream_idx on public.live_messages (stream_id, id desc);

-- ---------------------------------------------------------------------------
-- Email audit log
-- ---------------------------------------------------------------------------

create table public.email_notifications (
    id            uuid primary key,
    kind          varchar(64)  not null,
    from_addr     varchar(255) not null,
    to_addr       varchar(255) not null,
    subject       varchar(500) not null,
    body_preview  text,
    status        varchar(32)  not null,
    error_message text,
    ref_type      varchar(64),
    ref_id        uuid,
    created_at    timestamptz  not null default now()
);

create index idx_email_notifications_created_at
    on public.email_notifications (created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
--
-- Every authorization rule the Go handlers enforced lives in application code
-- (src/server/**), reached over a direct Postgres connection that is not
-- subject to RLS. So the baseline here is deny-all: RLS on, no policy. That
-- way a leaked anon key cannot read the tables even though nothing in the app
-- depends on these policies.
--
-- Live chat is the one exception. Browsers subscribe to live_messages through
-- Realtime Postgres Changes using the anon key, which does go through RLS, so
-- those two tables get explicit read-only policies.
-- ---------------------------------------------------------------------------

alter table public.users                enable row level security;
alter table public.user_roles           enable row level security;
alter table public.brand_profiles       enable row level security;
alter table public.brand_verifications  enable row level security;
alter table public.rate_cards           enable row level security;
alter table public.rate_card_requests   enable row level security;
alter table public.contracts            enable row level security;
alter table public.contract_signatures  enable row level security;
alter table public.contract_deliveries  enable row level security;
alter table public.blocked_words        enable row level security;
alter table public.email_notifications  enable row level security;
alter table public.live_streams         enable row level security;
alter table public.live_block_patterns  enable row level security;
alter table public.live_messages        enable row level security;

-- Anyone may watch a live room's chat. Writes are server-only: the moderation
-- pipeline in src/server/live/moderator.ts must run before a message lands,
-- so there is deliberately no insert policy for anon or authenticated.
create policy live_messages_public_read on public.live_messages
    for select to anon, authenticated using (true);

-- Stream metadata is public for the same reason (the browse page and the
-- channel embed both read it), but only while the stream is live.
create policy live_streams_public_read on public.live_streams
    for select to anon, authenticated using (status = 'live');

-- Realtime needs the tables added to its publication to emit change events.
alter publication supabase_realtime add table public.live_messages;
alter publication supabase_realtime add table public.live_streams;
