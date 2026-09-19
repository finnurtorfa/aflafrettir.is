import axios from 'axios';
import settings from '../../settings.json';
import type { NewsArticle, Category, Ad, SiteSettings } from '../types';

const publicClient = axios.create({ baseURL: settings.api.host });

export async function fetchPublishedArticles(): Promise<NewsArticle[]> {
  const res = await publicClient.get('/public/articles');
  return res.data.articles ?? [];
}

export async function fetchPublicArticle(id: string): Promise<NewsArticle> {
  const res = await publicClient.get(`/public/articles/${id}`);
  return res.data;
}

export async function fetchPublicCategories(): Promise<Category[]> {
  const res = await publicClient.get('/public/categories');
  return res.data.categories ?? [];
}

export async function fetchPublicAds(): Promise<Ad[]> {
  const res = await publicClient.get('/public/ads');
  return res.data.ads ?? [];
}

export async function fetchPublicSettings(): Promise<SiteSettings> {
  const res = await publicClient.get('/public/settings');
  return res.data;
}
