import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  capacitorSupabaseStorage,
  removePersistentItem,
  setPersistentItem,
} from '../utils/secureStorage';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const ANDROID_OAUTH_REDIRECT = 'in.digikavach.app://auth/callback';

// Capture OAuth URL params BEFORE createClient() strips window.location.hash
export const initialUrlHadOAuth =
  typeof window !== 'undefined' &&
  (window.location.hash.includes('access_token=') ||
    window.location.search.includes('code=') ||
    window.location.pathname === '/auth/callback');

export const initialUrlOAuthError =
  typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('error_description') ||
      new URLSearchParams(window.location.hash.replace(/^#/, '?')).get('error_description') ||
      new URLSearchParams(window.location.search).get('error') ||
      new URLSearchParams(window.location.hash.replace(/^#/, '?')).get('error')
    : null;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!, {
      auth: {
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: true,
        storage: capacitorSupabaseStorage,
      },
    })
  : null;

export function clearPendingOAuthFlags(): void {
  void removePersistentItem('oauth_pending_exchange');
  void removePersistentItem('oauth_pending_user_type');
  void removePersistentItem('oauth_pending_language');
}

export async function signInWithGoogleOAuth(options?: {
  userType?: string;
  language?: string;
}): Promise<void> {
  if (!supabase) {
    throw new Error(
      'Supabase Google Login is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }

  await setPersistentItem('oauth_pending_exchange', '1');
  if (options?.userType) {
    await setPersistentItem('oauth_pending_user_type', options.userType);
  }
  if (options?.language) {
    await setPersistentItem('oauth_pending_language', options.language);
  }

  if (Capacitor.isNativePlatform()) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: ANDROID_OAUTH_REDIRECT,
        skipBrowserRedirect: true,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    });
    if (error || !data?.url) {
      clearPendingOAuthFlags();
      throw error || new Error('Failed to obtain Google OAuth URL.');
    }
    await Browser.open({ url: data.url });
    return;
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    clearPendingOAuthFlags();
    throw error;
  }
}

export async function extractSupabaseTokenFromNativeUrl(url: string): Promise<string | null> {
  if (!supabase) return null;

  const parsed = new URL(url);
  const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''));
  const queryParams = parsed.searchParams;

  const errorMsg =
    queryParams.get('error_description') ||
    hashParams.get('error_description') ||
    queryParams.get('error') ||
    hashParams.get('error');
  if (errorMsg) {
    await Browser.close().catch(() => {});
    throw new Error(errorMsg);
  }

  const accessToken = hashParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token');
  if (accessToken && refreshToken) {
    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    await Browser.close().catch(() => {});
    if (error) throw error;
    return data.session?.access_token || accessToken;
  }

  const code = queryParams.get('code');
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    await Browser.close().catch(() => {});
    if (error) throw error;
    return data.session?.access_token || null;
  }

  await Browser.close().catch(() => {});
  return null;
}
