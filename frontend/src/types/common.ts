export interface ApiError {
  message: string;
  code: string;
  status: number;
  details?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ActivityItem {
  id: string;
  type: 'lesson_completed' | 'quiz_taken' | 'badge_earned' | 'score_updated';
  title: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export type SupportedLanguage = 'en' | 'te' | 'hi' | 'kn';

export interface TranslationMap {
  [key: string]: string | TranslationMap;
}
