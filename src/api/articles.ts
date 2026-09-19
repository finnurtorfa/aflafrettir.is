import { apiClient } from './client';
import type { NewsArticle } from '../types';

export interface CreateArticleRequest {
  title: string;
  content: string;
  author: string;
  imageUrl?: string;
  categoryId?: string | null;
  published: boolean;
  publishDate?: string | null;
}

export interface UpdateArticleRequest {
  title?: string;
  content?: string;
  author?: string;
  imageUrl?: string | null;
  categoryId?: string | null;
  published?: boolean;
  publishDate?: string | null;
}

export const listArticles = async (): Promise<NewsArticle[]> => {
  const { data } = await apiClient.get<{ articles: NewsArticle[] }>('/api/articles');
  return data.articles;
};

export const getArticle = async (id: string): Promise<NewsArticle> => {
  const { data } = await apiClient.get<NewsArticle>(`/api/articles/${id}`);
  return data;
};

export const createArticle = async (req: CreateArticleRequest): Promise<NewsArticle> => {
  const { data } = await apiClient.post<NewsArticle>('/api/articles', req);
  return data;
};

export const updateArticle = async (id: string, req: UpdateArticleRequest): Promise<NewsArticle> => {
  const { data } = await apiClient.patch<NewsArticle>(`/api/articles/${id}`, req);
  return data;
};

export const deleteArticle = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/articles/${id}`);
};
