export interface Category {
  id: string;
  name: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  author: string;
  imageUrl: string;
  categoryId: string | null;
  category: Category | null;
  createdAt: string;
  updatedAt: string;
  publishDate: string | null;
  published: boolean;
}

export interface Ad {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string;
  position: 'main' | 'sidebar' | 'integrated';
  active: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  token: string;
}

export interface SiteSettings {
  logoUrl: string;
  updatedAt: string;
}

export interface FishingReport {
  species: string;
  quantity: number;
  date: string;
  location: string;
}
