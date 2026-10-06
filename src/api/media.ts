import api from './client';

export type MediaKind = 'proof' | 'video';

export interface MediaUploadResult {
  kind: MediaKind;
  public_id: string;
  secure_url: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
}

export const uploadMedia = (file: File, kind: MediaKind) => {
  const form = new FormData();
  form.append('file', file);
  form.append('kind', kind);
  return api.post<MediaUploadResult>('/media/upload', form);
};
