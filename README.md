# Spotena

Spotena is a platform for content creators: moderated live chat alongside YouTube
streams, plus a brand ↔ influencer marketplace for rate cards and contracts.

Next.js (App Router) on Vercel, Supabase for Postgres, Auth, and Realtime,
Cloudinary for media.

This is a port of the Go service in `spotena-go`. See
[Architecture](#architecture) for what changed and why.

## Develop

### Prerequisites

- Node.js 20+
- A Vercel project linked to a Supabase instance (see [Setup](#setup))

### Run

```bash
npm install
vercel env pull .env.local    # pulls the Supabase credentials the integration set
npm run dev
```

Open <http://localhost:3000>.

### Checks

```bash
npm run typecheck    # tsc --noEmit
npm run lint
npm run build        # production build; catches server/client boundary errors
```

## Setup

### 1. Connect Supabase through Vercel

In the Vercel dashboard, open **Storage → Create Database → Supabase**, or add
the Supabase integration from the Marketplace and link it to this project.

The integration provisions the database and injects these variables into every
environment, so you never copy credentials by hand:

| Variable | Used for |
| --- | --- |
| `POSTGRES_URL` | Pooled connection for serverless functions |
| `POSTGRES_URL_NON_POOLING` | Session-mode connection for migrations |
| `NEXT_PUBLIC_SUPABASE_URL` | Auth and Realtime, browser and server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth and Realtime, browser and server |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only admin operations |

### 2. Apply the schema

`supabase/migrations/` holds the consolidated schema. Apply it with the Supabase
CLI:

```bash
supabase link --project-ref <ref>
supabase db push
```

Or paste the migration into the SQL editor in the Supabase dashboard.

The schema enables RLS on every table with a deny-all baseline, because all
application queries run over a direct Postgres connection that is not subject to
RLS. The only explicit policies grant read access to `live_messages` and live
`live_streams`, which browsers subscribe to directly through Realtime.

### 3. Configure Auth

In **Supabase → Authentication**:

- **Providers → Google**: enable it and paste the OAuth client ID and secret.
  Add `https://<project-ref>.supabase.co/auth/v1/callback` as an authorised
  redirect URI in the Google Cloud console.
- **URL Configuration**: set the Site URL to your production domain and add
  `http://localhost:3000/**` plus your Vercel preview domains to the redirect
  allow-list.
- **Email templates**: the confirmation email is Supabase's now, not the
  application's. Customise it here.

### 4. Set the remaining variables

Cloudinary, SMTP, and the HuggingFace token are not part of the integration. Add
them in **Vercel → Settings → Environment Variables**; `.env.example` documents
each one and what breaks without it.

## Architecture

### Request flow

Browsers talk to route handlers under `src/app/api/v1/`, which preserve the Go
service's URL structure and its snake_case JSON contract. Those handlers
authenticate through Supabase Auth, then query Postgres with Drizzle.

```
src/
  app/api/v1/     route handlers           ← internal/handler
  server/         business logic           ← internal/service + internal/repository
  db/             Drizzle schema + client  ← migrations/
  types/          the HTTP contract        ← internal/domain
  components/     UI                       ← web/src/components
  api/            typed client for /api/v1 ← web/src/api
```

### What changed from the Go service

**Auth moved to Supabase.** The Go service issued its own HS256 JWTs, hashed
passwords with bcrypt, verified Google ID tokens, and ran an
`email_verification_tokens` table. Supabase Auth owns all of that now.
`public.users` became a profile table keyed by `auth.users(id)`; the
`password_hash` and `google_id` columns are gone, and `email_verified_at` mirrors
`auth.users.email_confirmed_at`. Sessions are cookies rather than a bearer token
in `localStorage`, so the API client sends credentials instead of an
`Authorization` header.

**Live chat became durable.** `internal/live` kept every room in process memory:
a goroutine per room owning the client set, chat history in a ring buffer, block
patterns, allow policy, and a per-user token bucket. Vercel functions share no
memory and cannot hold a WebSocket, so room state moved into `live_streams`,
`live_block_patterns`, and `live_messages`. Clients receive messages through
Supabase Realtime Postgres Changes and report themselves through Presence for
viewer counts. Posting goes through `POST /api/v1/live/:id/messages`, which
rate-limits and moderates before inserting — there is no insert policy on
`live_messages`, so a client cannot bypass that path.

**Crawler OG rendering is gone.** `internal/handler/og.go` and the
user-agent-sniffing rewrite in `deploy/Caddyfile` existed only because a Vite SPA
cannot server-render meta tags. `generateMetadata` does it for every request, so
the duplicate HTML template and the `Vary: User-Agent` header are unnecessary.
The payload itself is unchanged: see `src/server/og/channel.ts`.

**Secrets moved to Vercel.** The Go repo kept SOPS-encrypted `.env` files under
`secrets/` with an age key per operator. Vercel's encrypted environment variables
replace that, so there is no SOPS step and no key to distribute.

**Dropped.** `creator_funding` and `video_requests` (migrations 2–4) are not
ported: the Go router exposed no routes for them and the SPA redirected
`/video-requests` away. The dead `web/src/api/funding.ts` and `videoRequests.ts`
clients went with them.

### Database

`supabase/migrations/*.sql` is the single source of truth for schema. To change
it: write the migration, apply it with `supabase db push`, then mirror the change
into `src/db/schema.ts` by hand.

**Do not run `drizzle-kit push` or `drizzle-kit generate` against this
database.** Drizzle cannot represent row level security, so it reads the
policies as drift and resolves them by dropping every policy and disabling RLS
on every table — which leaves the entire database readable with the anon key.
Those commands are deliberately absent from `package.json`; `drizzle.config.ts`
exists only so `npm run db:studio` can connect.

## Deploy

Push to the default branch. Vercel builds and promotes to production; every other
branch gets a preview deployment with the same Supabase project attached.

Run new migrations against the database before the deployment that depends on
them, since Vercel does not run them for you.
