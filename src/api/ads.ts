import { apiClient } from './client';
import type { Ad } from '../types';

export async function listAds(): Promise<Ad[]> {
  const { data } = await apiClient.get<{ ads: Ad[] }>('/api/ads');
  return data.ads ?? [];
}

export async function createAd(input: Omit<Ad, 'id' | 'createdAt' | 'updatedAt'>): Promise<Ad> {
  const { data } = await apiClient.post<Ad>('/api/ads', input);
  return data;
}

export async function updateAd(id: string, input: Omit<Ad, 'id' | 'createdAt' | 'updatedAt'>): Promise<Ad> {
  const { data } = await apiClient.patch<Ad>(`/api/ads/${id}`, input);
  return data;
}

export async function deleteAd(id: string): Promise<void> {
  await apiClient.delete(`/api/ads/${id}`);
}
