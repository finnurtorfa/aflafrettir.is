import { apiClient } from './client';

export interface AdminUser {
  user_id: string;
  email: string;
  name: string;
  scopes: string[];
  created_at: string;
}

export interface CreateUserRequest {
  user_id: string;
  email: string;
  name: string;
  password: string;
  scopes: string[];
}

export interface UpdateUserRequest {
  email?: string;
  name?: string;
  password?: string;
  scopes?: string[];
}

export async function listAdminUsers(): Promise<AdminUser[]> {
  const { data } = await apiClient.get<{ users: AdminUser[] }>('/api/admin/users');
  return data.users ?? [];
}

export async function createAdminUser(req: CreateUserRequest): Promise<AdminUser> {
  const { data } = await apiClient.post<AdminUser>('/api/admin/users', req);
  return data;
}

export async function updateAdminUser(id: string, req: UpdateUserRequest): Promise<AdminUser> {
  const { data } = await apiClient.patch<AdminUser>(`/api/admin/users/${id}`, req);
  return data;
}

export async function deleteAdminUser(id: string): Promise<void> {
  await apiClient.delete(`/api/admin/users/${id}`);
}
