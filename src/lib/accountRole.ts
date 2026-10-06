export type AccountRole = 'influencer' | 'brand';

export function parseAccountRole(value: string | null | undefined): AccountRole {
  return value === 'brand' ? 'brand' : 'influencer';
}

export function defaultHomeForRole(role: AccountRole): string {
  return role === 'brand' ? '/brand/dashboard' : '/profile';
}

export function userHasRole(
  user: { roles?: string[]; account_type?: string } | null | undefined,
  role: AccountRole,
): boolean {
  if (!user) return false;
  if (Array.isArray(user.roles) && user.roles.length > 0) {
    return user.roles.includes(role);
  }
  return user.account_type === role;
}

export function userRoles(user: { roles?: string[]; account_type?: string } | null | undefined): AccountRole[] {
  if (!user) return [];
  if (Array.isArray(user.roles) && user.roles.length > 0) {
    return user.roles.filter((r): r is AccountRole => r === 'brand' || r === 'influencer');
  }
  if (user.account_type === 'brand' || user.account_type === 'influencer') {
    return [user.account_type];
  }
  return [];
}

const ACTIVE_ROLE_KEY = 'spotena_active_role';

/**
 * Read during render by the navbar, which is prerendered on the server where
 * there is no localStorage. The null fallback is safe because the signed-out
 * tree does not branch on the active role.
 */
export function getActiveRole(user: { roles?: string[]; account_type?: string } | null): AccountRole {
  const stored = typeof window === 'undefined' ? null : window.localStorage.getItem(ACTIVE_ROLE_KEY);
  const roles = userRoles(user);
  if (stored === 'brand' || stored === 'influencer') {
    if (roles.length === 0 || roles.includes(stored)) {
      return stored;
    }
  }
  if (user?.account_type === 'brand' || user?.account_type === 'influencer') {
    return user.account_type;
  }
  return roles[0] ?? 'influencer';
}

export function setActiveRole(role: AccountRole) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ACTIVE_ROLE_KEY, role);
}

export function loginPath(next: string, role?: AccountRole) {
  const params = new URLSearchParams();
  if (role) params.set('role', role);
  if (next) params.set('next', next);
  const qs = params.toString();
  return qs ? `/login?${qs}` : '/login';
}

export function homeForUser(user: { roles?: string[]; account_type?: string } | null): string {
  return defaultHomeForRole(getActiveRole(user));
}
