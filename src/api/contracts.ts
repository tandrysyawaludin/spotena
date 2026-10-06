import api from './client';
import type { Contract, ContractSignature, ContractVerification } from '@/types';

export type { Contract, ContractSignature, ContractVerification };

export const releaseContract = (requestId: string) =>
  api.post<{ contract: Contract }>(`/me/rate-card-requests/${requestId}/contract/release`);

export const getContractByRequest = (requestId: string) =>
  api.get<{ contract: Contract | null }>(`/me/rate-card-requests/${requestId}/contract`);

export const getContract = (id: string) =>
  api.get<{ contract: Contract }>(`/me/contracts/${id}`);

export const signContract = (id: string, signatureDataURL: string) =>
  api.post<{ contract: Contract; signature: ContractSignature }>(`/me/contracts/${id}/sign`, {
    signature_data_url: signatureDataURL,
  });

export const reviewContract = (id: string, action: 'accept' | 'request_changes' | 'decline', message?: string) =>
  api.post<{ contract: Contract }>(`/me/contracts/${id}/review`, { action, message });

export const voidContract = (id: string) =>
  api.post<{ contract: Contract }>(`/me/contracts/${id}/void`);

export const listMyContracts = () =>
  api.get<{ contracts: Contract[] }>('/me/contracts');

export const listSignatureHistory = () =>
  api.get<{ signatures: ContractSignature[] }>('/me/signatures/history');

export const verifyContract = (code: string) =>
  api.get<{ verification: ContractVerification }>(`/verify/${encodeURIComponent(code)}`);
