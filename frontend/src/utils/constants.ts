import { Capacitor } from '@capacitor/core';

export const APP_NAME = 'DigiKavach';
export const APP_TAGLINE = 'Learn. Identify. Prevent. Protect.';
export const APP_DESCRIPTION = 'AI-powered cyber safety and digital fraud awareness platform for India';

export const API_URL_STORAGE_KEY = 'digikavach_api_url';

export const DEFAULT_CLOUD_ANDROID_API_URL = 'https://digikavach-api.vercel.app/api/v1';

export function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const customUrl = localStorage.getItem(API_URL_STORAGE_KEY)?.trim();
    if (customUrl) {
      if (customUrl.startsWith('http://10.147.243.202:')) {
        localStorage.removeItem(API_URL_STORAGE_KEY);
      } else {
        try {
          const parsed = new URL(customUrl);
          if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return customUrl.replace(/\/+$/, '');
          }
        } catch {
          localStorage.removeItem(API_URL_STORAGE_KEY);
        }
      }
    }
  }
  if (Capacitor.isNativePlatform()) {
    return (
      (import.meta.env.VITE_ANDROID_API_URL as string | undefined) ||
      DEFAULT_CLOUD_ANDROID_API_URL
    );
  }
  return (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    '/api/v1'
  );
}

export const API_BASE_URL = getApiBaseUrl();

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', speechLang: 'en-IN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', speechLang: 'te-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechLang: 'hi-IN' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', speechLang: 'kn-IN' },
] as const;

export const USER_TYPES = [
  { value: 'student', label: 'Student', description: 'College or school learner building cyber awareness' },
  { value: 'senior', label: 'Senior Citizen', description: 'Simplified, voice-guided protection mode' },
  { value: 'general', label: 'General User', description: 'Everyday smartphone and UPI safety' },
] as const;

export const EMERGENCY_HELPLINE = '1930';
export const CYBERCRIME_PORTAL = 'https://cybercrime.gov.in/';

export const DASHBOARD_ROUTES: Record<string, string> = {
  student: '/dashboard',
  general: '/dashboard',
  senior: '/senior',
  admin: '/admin',
};
