import api from './client';
import type { EmailNotification } from '@/types';

export type { EmailNotification };

export const listEmailNotifications = (params?: { limit?: number; offset?: number }) =>
  api.get<{ notifications: EmailNotification[] }>('/admin/email-notifications', { params });
