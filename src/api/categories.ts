import { apiClient } from './client';
import type { Category } from '../types';

export interface CreateCategoryRequest {
  name: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface UpdateCategoryRequest {
  name?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export const listCategories = async (): Promise<Category[]> => {
  const { data } = await apiClient.get<{ categories: Category[] }>('/api/categories');
  return data.categories;
};

export const createCategory = async (req: CreateCategoryRequest): Promise<Category> => {
  const { data } = await apiClient.post<Category>('/api/categories', req);
  return data;
};

export const updateCategory = async (id: string, req: UpdateCategoryRequest): Promise<Category> => {
  const { data } = await apiClient.patch<Category>(`/api/categories/${id}`, req);
  return data;
};

export const deleteCategory = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/categories/${id}`);
};
