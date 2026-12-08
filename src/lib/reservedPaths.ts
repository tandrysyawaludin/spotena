/** App routes that must not be treated as influencer usernames. */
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

/** Client-side mirror of the server reserved-name check. */
export function isReservedUsername(username: string): boolean {
  return RESERVED_USERNAMES.has(username.trim().toLowerCase());
}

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
