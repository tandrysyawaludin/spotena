import api from './client';
import type { AuthResponse } from './auth';
import type { BrandProfile, BrandVerification, User } from '@/types';

export type { BrandProfile, BrandVerification };

/**
 * As in ./auth, the /auth/brand/* calls are carried over from the Go service
 * and have no Next route handler — brand sign-in and email confirmation are
 * Supabase flows now.
 */
export const registerBrand = (data: Record<string, string>) =>
  api.post<AuthResponse>('/auth/brand/register', data);

export const loginBrand = (email: string, password: string) =>
  api.post<AuthResponse>('/auth/brand/login', { email, password });

export const verifyBrandEmail = (token: string) =>
  api.get<{ user: User; message: string }>(`/auth/brand/verify-email?token=${encodeURIComponent(token)}`);

export const resendBrandVerification = () =>
  api.post<{ message: string }>('/auth/brand/resend-verification');

export const getBrandProfile = () =>
  api.get<{ profile: BrandProfile; completion: string; verification_status: string }>('/me/brand/profile');

export const updateBrandProfile = (data: Partial<BrandProfile>) =>
  api.put<{ profile: BrandProfile; completion: string }>('/me/brand/profile', data);

export const getBrandVerification = () =>
  api.get<{ verification: BrandVerification }>('/me/brand/verification');

export const submitBrandVerification = (data: Partial<BrandVerification>) =>
  api.post<{ verification: BrandVerification; message: string }>('/me/brand/verification', data);
