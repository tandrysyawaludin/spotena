import api from './client';
import type { RateCard, RateCardContent } from '@/types';

export type { RateCard, RateCardContent };

export const listRateCards = () =>
  api.get<{ rate_cards: RateCard[] }>('/me/rate-cards');

export const createRateCard = (data: { title?: string; currency?: string; use_template?: boolean; content?: RateCardContent }) =>
  api.post<{ rate_card: RateCard }>('/me/rate-cards', data);

export const updateRateCard = (id: string, data: Partial<RateCard> & { content?: RateCardContent }) =>
  api.put<{ rate_card: RateCard }>(`/me/rate-cards/${id}`, data);

export const duplicateRateCard = (id: string) =>
  api.post<{ rate_card: RateCard }>(`/me/rate-cards/${id}/duplicate`);

export const archiveRateCard = (id: string) =>
  api.post<{ rate_card: RateCard }>(`/me/rate-cards/${id}/archive`);

export const deleteRateCard = (id: string) =>
  api.delete(`/me/rate-cards/${id}`);
