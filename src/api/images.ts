import { apiClient } from './client';

export interface ImageRecord {
  id: string;
  articleId: string;
  key: string;
  url: string;
  filename: string;
  contentType: string;
  size: number;
  createdAt: string;
}

interface PresignResult {
  key: string;
  uploadUrl: string;
  url: string;
}

export async function presignAd(filename: string, contentType: string): Promise<PresignResult> {
  const res = await apiClient.post('/api/ads/images/presign', { filename, contentType });
  return res.data;
}

export async function presignLogo(filename: string, contentType: string): Promise<PresignResult> {
  const res = await apiClient.post('/api/settings/logo/presign', { filename, contentType });
  return res.data;
}

export async function presignTemp(filename: string, contentType: string): Promise<PresignResult> {
  const res = await apiClient.post('/api/images/presign-temp', { filename, contentType });
  return res.data;
}

export async function presignUpload(articleId: string, filename: string, contentType: string): Promise<PresignResult> {
  const res = await apiClient.post(`/api/articles/${articleId}/images/presign`, { filename, contentType });
  return res.data;
}

export async function confirmUpload(
  articleId: string,
  key: string,
  filename: string,
  contentType: string,
  size: number,
): Promise<ImageRecord> {
  const res = await apiClient.post(`/api/articles/${articleId}/images`, { key, filename, contentType, size });
  return res.data;
}

export async function listImages(articleId: string): Promise<ImageRecord[]> {
  const res = await apiClient.get(`/api/articles/${articleId}/images`);
  return res.data.images ?? [];
}

export async function deleteImage(imageId: string): Promise<void> {
  await apiClient.delete(`/api/images/${imageId}`);
}
