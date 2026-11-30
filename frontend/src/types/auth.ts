export type UserRole = 'student' | 'senior' | 'general' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  language: string;
  avatar_url?: string;
  cyber_score: number;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  user_type: UserRole;
  language: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
