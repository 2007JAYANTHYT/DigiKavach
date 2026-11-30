import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { LoginRequest, RegisterRequest, TokenResponse, User } from '../../types/auth';

export async function loginUser(credentials: LoginRequest): Promise<TokenResponse> {
  const response = await api.post<TokenResponse>(ENDPOINTS.AUTH.LOGIN, credentials);
  return response.data;
}

export async function registerUser(data: RegisterRequest): Promise<TokenResponse> {
  const response = await api.post<TokenResponse>(ENDPOINTS.AUTH.REGISTER, data);
  return response.data;
}

export async function exchangeSupabaseSession(payload: {
  supabase_access_token: string;
  user_type?: string;
  language?: string;
}): Promise<TokenResponse> {
  const response = await api.post<TokenResponse>(ENDPOINTS.AUTH.SUPABASE, payload);
  return response.data;
}

export async function refreshToken(token: string): Promise<TokenResponse> {
  const response = await api.post<TokenResponse>(ENDPOINTS.AUTH.REFRESH, {
    refresh_token: token,
  });
  return response.data;
}

export async function getCurrentUser(): Promise<User> {
  const response = await api.get<User>(ENDPOINTS.AUTH.ME);
  return response.data;
}

export async function logoutUser(): Promise<void> {
  try {
    await api.post(ENDPOINTS.AUTH.LOGOUT);
  } catch {
    // Logout should always succeed locally
  }
}
