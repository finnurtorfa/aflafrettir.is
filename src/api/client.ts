import axios from 'axios';
import settings from '../../settings.json';

export const apiClient = axios.create({
  baseURL: settings.api.host,
});

// Attach the Bearer token from the logged-in user on every request.
apiClient.interceptors.request.use((config) => {
  const saved = localStorage.getItem('user');
  if (saved) {
    const { token } = JSON.parse(saved) as { token: string };
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
