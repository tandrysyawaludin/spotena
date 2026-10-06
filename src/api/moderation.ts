import api from './client';
import type { BlockedWord } from '@/types';

export type { BlockedWord };

export const listMyBlockedWords = () =>
  api.get<{ words: BlockedWord[] }>('/me/moderation/blocked-words');

export const addMyBlockedWord = (word: string) =>
  api.post<{ word: BlockedWord }>('/me/moderation/blocked-words', { word });

export const deleteMyBlockedWord = (id: string) =>
  api.delete(`/me/moderation/blocked-words/${id}`);
