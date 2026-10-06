import api from './client';
import type { User } from '@/types';

export type { User };

/** No `token` field any more — the session lives in a Supabase cookie. */
export interface AuthResponse {
  user: User;
  message?: string;
}

/**
 * The three credential calls below still address the Go service's routes.
 * Nothing under src/app/api/v1/auth answers them: sign-in, sign-up, and
 * Google now go through supabase.auth from the browser. They are kept so the
 * shape of this module matches the SPA, not because they resolve today.
 */
export const loginWithGoogle = (credential: string, accountType: 'influencer' | 'brand' = 'influencer') =>
  api.post<AuthResponse>('/auth/google', { credential, account_type: accountType });

export const registerInfluencer = (data: {
  full_name?: string;
  email: string;
  password: string;
  username?: string;
}) => api.post<AuthResponse>('/auth/influencer/register', data);

export const loginInfluencer = (email: string, password: string) =>
  api.post<AuthResponse>('/auth/influencer/login', { email, password });

export const getMe = () => api.get<{ user: User }>('/me');

export const updateProfile = (data: Partial<User>) =>
  api.put<{ user: User }>('/profile', data);

export const uploadAvatar = (file: File) => {
  const form = new FormData();
  form.append('avatar', file);
  return api.post<{ user: User }>('/profile/avatar', form);
};
