import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const SESSION_KEYS = ['user', 'access_token', 'refresh_token'] as const;

export async function setPersistentItem(key: string, value: string): Promise<void> {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota errors in restricted webviews
  }
  if (Capacitor.isNativePlatform()) {
    await Preferences.set({ key, value }).catch(() => {});
  }
}

export async function getPersistentItem(key: string): Promise<string | null> {
  let localVal: string | null = null;
  try {
    localVal = localStorage.getItem(key);
  } catch {
    localVal = null;
  }
  if (localVal !== null) return localVal;

  if (Capacitor.isNativePlatform()) {
    try {
      const { value } = await Preferences.get({ key });
      if (value !== null) {
        try {
          localStorage.setItem(key, value);
        } catch {
          // Ignore mirror failure
        }
        return value;
      }
    } catch {
      // Ignore native read error
    }
  }
  return null;
}

export async function getNativeFirstItem(key: string): Promise<string | null> {
  if (Capacitor.isNativePlatform()) {
    try {
      const { value } = await Preferences.get({ key });
      if (value !== null) {
        try {
          localStorage.setItem(key, value);
        } catch {
          // Ignore mirror failure
        }
        return value;
      }
    } catch {
      // Fall back safely to localStorage below
    }
  }
  return getPersistentItem(key);
}

export async function removePersistentItem(key: string): Promise<void> {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
  if (Capacitor.isNativePlatform()) {
    await Preferences.remove({ key }).catch(() => {});
  }
}

export async function saveAuthSession(userJson: string, accessToken: string, refreshToken: string): Promise<void> {
  await Promise.all([
    setPersistentItem('user', userJson),
    setPersistentItem('access_token', accessToken),
    setPersistentItem('refresh_token', refreshToken),
  ]);
}

export async function clearAuthSession(): Promise<void> {
  await Promise.all(SESSION_KEYS.map((key) => removePersistentItem(key)));
}

export async function restoreAuthSessionFromNative(): Promise<{
  user: string | null;
  accessToken: string | null;
  refreshToken: string | null;
}> {
  if (Capacitor.isNativePlatform()) {
    try {
      const { keys } = await Preferences.keys();
      await Promise.all(
        keys
          .filter(
            (k) =>
              k === 'user' ||
              k === 'access_token' ||
              k === 'refresh_token' ||
              k === 'language' ||
              k === 'theme' ||
              k.startsWith('sb-')
          )
          .map(async (k) => {
            const { value } = await Preferences.get({ key: k });
            if (value !== null) {
              // Native SharedPreferences is authoritative over Chromium WebView localStorage
              localStorage.setItem(k, value);
            } else {
              const fallback = localStorage.getItem(k);
              if (fallback !== null) {
                await Preferences.set({ key: k, value: fallback }).catch(() => {});
              }
            }
          })
      );
    } catch {
      // Fallback safely to direct reads below
    }
  }

  const [user, accessToken, refreshToken] = await Promise.all([
    getNativeFirstItem('user'),
    getNativeFirstItem('access_token'),
    getNativeFirstItem('refresh_token'),
  ]);
  return { user, accessToken, refreshToken };
}

/**
 * Storage adapter for @supabase/supabase-js that mirrors auth sessions to Android SharedPreferences.
 */
export const capacitorSupabaseStorage = {
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    void setPersistentItem(key, value);
  },
  removeItem(key: string): void {
    void removePersistentItem(key);
  },
};

export function isJwtExpiredOrExpiringSoon(token: string, leewaySeconds = 60): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp !== 'number') return false;
    const nowSec = Math.floor(Date.now() / 1000);
    return payload.exp - leewaySeconds <= nowSec;
  } catch {
    return true;
  }
}
