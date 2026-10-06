import api from './client';
import type { ChannelTheme, ContractDelivery, User } from '@/types';

export type { ChannelTheme, ContractDelivery };

export const getContractDelivery = (contractId: string) =>
  api.get<{ delivery: ContractDelivery }>(`/me/contracts/${contractId}/delivery`);

export const submitContractWork = (contractId: string, file: File, workType: string, title?: string, message?: string) => {
  const form = new FormData();
  form.append('file', file);
  form.append('work_type', workType);
  if (title) form.append('title', title);
  if (message) form.append('message', message);
  return api.post<{ delivery: ContractDelivery }>(`/me/contracts/${contractId}/delivery/submit`, form);
};

export const acceptContractPreview = (contractId: string) =>
  api.post<{ delivery: ContractDelivery }>(`/me/contracts/${contractId}/delivery/accept`);

export const requestContractChanges = (contractId: string, message: string) =>
  api.post<{ delivery: ContractDelivery }>(`/me/contracts/${contractId}/delivery/request-changes`, { message });

export const submitContractPayment = (contractId: string, file: File) => {
  const form = new FormData();
  form.append('file', file);
  return api.post<{ delivery: ContractDelivery }>(`/me/contracts/${contractId}/delivery/payment`, form);
};

export const confirmContractPayment = (contractId: string) =>
  api.post<{ delivery: ContractDelivery }>(`/me/contracts/${contractId}/delivery/confirm-payment`);

export const completeContractDelivery = (contractId: string) =>
  api.post<{ delivery: ContractDelivery }>(`/me/contracts/${contractId}/delivery/complete`);

export const updateChannelTheme = (theme: ChannelTheme) =>
  api.put<{ user: User; channel_theme: ChannelTheme }>('/profile/channel-theme', theme);

export const uploadChannelBackground = (file: File) => {
  const form = new FormData();
  form.append('background', file);
  return api.post<{ user: User; channel_theme: ChannelTheme }>('/profile/background', form);
};

export const removeChannelBackground = () =>
  api.delete<{ user: User; channel_theme: ChannelTheme }>('/profile/background');
