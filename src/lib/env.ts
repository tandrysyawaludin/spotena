/**
 * Server configuration, ported from internal/config/config.go.
 *
 * Variable names follow what the Vercel ↔ Supabase marketplace integration
 * injects (POSTGRES_URL, SUPABASE_*, NEXT_PUBLIC_SUPABASE_*) so a linked
 * project needs no manual database or auth wiring. Everything the Go service
 * read from SOPS-managed .env files — Cloudinary, SMTP, HuggingFace — still
 * has to be set by hand in the Vercel dashboard.
 *
 * Import this from server code only. Browser-safe values live in publicEnv.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. ` +
        `See README.md § Environment for where it comes from.`,
    );
  }
  return value;
}

function optional(name: string, fallback = ''): string {
  return process.env[name] || fallback;
}

function integer(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) {
    throw new Error(`Invalid ${name}: expected an integer, got ${raw}`);
  }
  return parsed;
}

export const env = {
  nodeEnv: optional('NODE_ENV', 'development'),
  isProduction: process.env.NODE_ENV === 'production',

  /**
   * Public origin used in emails, the sitemap, and OG tags. Vercel sets
   * VERCEL_PROJECT_PRODUCTION_URL on every deployment, so production works
   * without configuration while previews and local dev fall back sensibly.
   */
  get siteUrl(): string {
    if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
    if (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
      return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
    }
    if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
    return 'http://localhost:3000';
  },

  /**
   * The Go sitemap handler refused to emit a non-HTTPS base and fell back to
   * the apex domain. Same rule here so preview deployments never publish
   * localhost URLs into a sitemap.
   */
  get canonicalUrl(): string {
    const url = this.siteUrl;
    return url.startsWith('https://') ? url : 'https://spotena.com';
  },

  database: {
    /** Transaction-pooled connection, correct for serverless functions. */
    get url(): string {
      return process.env.POSTGRES_URL || required('DATABASE_URL');
    },
    /** Session-mode connection, required for migrations and DDL. */
    get directUrl(): string {
      return (
        process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL || required('DATABASE_URL')
      );
    },
  },

  supabase: {
    get url(): string {
      return process.env.NEXT_PUBLIC_SUPABASE_URL || required('SUPABASE_URL');
    },
    get anonKey(): string {
      return (
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        process.env.SUPABASE_ANON_KEY ||
        required('NEXT_PUBLIC_SUPABASE_ANON_KEY')
      );
    },
    get serviceRoleKey(): string {
      return required('SUPABASE_SERVICE_ROLE_KEY');
    },
  },

  cloudinary: {
    cloudName: optional('CLOUDINARY_CLOUD_NAME'),
    apiKey: optional('CLOUDINARY_API_KEY'),
    apiSecret: optional('CLOUDINARY_API_SECRET'),
    get enabled(): boolean {
      return Boolean(this.cloudName && this.apiKey && this.apiSecret);
    },
  },

  email: {
    host: optional('SMTP_HOST'),
    port: integer('SMTP_PORT', 587),
    user: optional('SMTP_USER'),
    pass: optional('SMTP_PASS'),
    from: optional('SMTP_FROM', 'Spotena <notif@spotena.com>'),
    adminEmail: optional('ADMIN_EMAIL'),
    get enabled(): boolean {
      return Boolean(this.host && this.user && this.pass);
    },
  },

  moderation: {
    /** HuggingFace toxic-bert, as in internal/live/moderator.go. */
    hfApiToken: optional('HF_API_TOKEN'),
    get aiEnabled(): boolean {
      return Boolean(this.hfApiToken);
    },
  },
} as const;

/** Values safe to reference from client components. */
export const publicEnv = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
};
