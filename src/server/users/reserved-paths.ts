/**
 * App routes that must not be treated as influencer usernames.
 *
 * Port of web/src/lib/reservedPaths.ts. The Go API never checked this — the
 * SPA intercepted `/:username` before calling the backend. Now that the
 * channel route and the API live in the same app, the list has to be
 * authoritative server-side too, otherwise `/admin` would resolve as a
 * username lookup the moment someone registered that name.
 */
export const RESERVED_USERNAMES = new Set([
  'demo',
  'rate-cards',
  'rate-card-requests',
  'rate-card-template',
  'rate-calculator',
  'rate-card-guide',
  'how-much-to-charge',
  'rate-card-screenshot',
  'live-chat-moderation',
  'harga-endorsement-instagram',
  'brand',
  'admin',
  'login',
  'register',
  'profile',
  'help',
  'about',
  'legal',
  'api',
  'live',
  'contracts',
  'verify',
  'signatures',
  'video-requests',
  'messages',
  'wallet',
  'for-brands',
  'for-influencers',
]);

export const RESERVED_REDIRECTS: Record<string, string> = {
  'rate-cards': '/rate-cards',
  'rate-card-requests': '/rate-card-requests',
  brand: '/brand/dashboard',
  admin: '/admin/emails',
  login: '/login',
  register: '/register',
  profile: '/profile',
  help: '/help',
  about: '/about',
  live: '/',
  contracts: '/contracts',
  verify: '/verify',
  signatures: '/signatures',
  'video-requests': '/rate-card-requests',
  'for-brands': '/register?role=brand',
  'for-influencers': '/register?role=influencer',
};

export function isReservedUsername(username: string): boolean {
  return RESERVED_USERNAMES.has(username.trim().toLowerCase());
}
