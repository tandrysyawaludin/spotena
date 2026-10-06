import api from './client';
import type { RateCardRequest } from '@/types';

export type { RateCardRequest };

export const createRateCardRequest = (username: string, campaign_brief: string) =>
  api.post<{ request: RateCardRequest; message: string }>(`/u/${username}/rate-card-requests`, { campaign_brief });

export const listSentRequests = (archived = false) =>
  api.get<{ requests: RateCardRequest[] }>(`/me/rate-card-requests/sent${archived ? '?archived=1' : ''}`);

export const listReceivedRequests = (archived = false) =>
  api.get<{ requests: RateCardRequest[] }>(`/me/rate-card-requests/received${archived ? '?archived=1' : ''}`);

export const getRateCardRequest = (id: string) =>
  api.get<{ request: RateCardRequest }>(`/me/rate-card-requests/${id}`);

export const updateRateCardRequest = (id: string, campaign_brief: string) =>
  api.put<{ request: RateCardRequest }>(`/me/rate-card-requests/${id}`, { campaign_brief });

export const cancelRateCardRequest = (id: string) =>
  api.post<{ request: RateCardRequest }>(`/me/rate-card-requests/${id}/cancel`);

export const approveRateCardRequest = (id: string, rate_card_id: string, influencer_message?: string) =>
  api.post<{ request: RateCardRequest }>(`/me/rate-card-requests/${id}/approve`, { rate_card_id, influencer_message });

export const rejectRateCardRequest = (id: string) =>
  api.post<{ request: RateCardRequest }>(`/me/rate-card-requests/${id}/reject`);

export const archiveRateCardRequest = (id: string) =>
  api.post<{ request: RateCardRequest }>(`/me/rate-card-requests/${id}/archive`);

export const downloadRateCard = async (id: string) => {
  const { data } = await api.get<Blob>(`/me/rate-card-requests/${id}/download`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rate-card.txt';
  a.click();
  window.URL.revokeObjectURL(url);
};
