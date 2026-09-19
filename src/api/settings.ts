import { apiClient } from './client';
import type { SiteSettings } from '../types';

export async function getSettings(): Promise<SiteSettings> {
  const { data } = await apiClient.get<SiteSettings>('/api/settings');
  return data;
}

export async function updateLogo(logoUrl: string): Promise<SiteSettings> {
  const { data } = await apiClient.put<SiteSettings>('/api/settings', { logoUrl });
  return data;
}
