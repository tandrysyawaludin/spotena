import api from './client';
import type { User } from '@/types';

export type { User };

export const getUsers = (page = 1, pageSize = 20) =>
  api.get<{ users: User[]; total: number; page: number; page_size: number }>(
    '/users',
    { params: { page, page_size: pageSize } }
  );

export const getUserById = (id: string) =>
  api.get<{ user: User }>(`/users/${id}`);

export const getUserByUsername = (username: string) =>
  api.get<{ user: User }>(`/u/${username}`);
