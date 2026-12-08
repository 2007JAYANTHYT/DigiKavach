import { Globe } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../features/auth/useAuth';
import { SUPPORTED_LANGUAGES } from '../utils/constants';
import type { SupportedLanguage } from '../types/common';
import api from '../services/api';
import { ENDPOINTS } from '../services/endpoints';
import { setPersistentItem } from '../utils/secureStorage';

export function LanguageSwitcher({ large = false }: { large?: boolean }) {
  const { language, setLanguage } = useLanguage();
  const { isAuthenticated, user } = useAuth();

  const handleChange = async (code: SupportedLanguage) => {
    setLanguage(code);
    if (isAuthenticated && user) {
      const updatedUser = { ...user, language: code, preferred_language: code };
      void setPersistentItem('user', JSON.stringify(updatedUser));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('digikavach:user-updated', { detail: updatedUser }));
      }
      try {
        await api.patch(ENDPOINTS.USERS.LANGUAGE, { language: code });
      } catch {
        // Local preference remains persisted even if offline
      }
    }
  };

  return (
    <div className="inline-flex items-center gap-1.5">
      <Globe className={large ? 'h-6 w-6 text-[#1e3a5f] dark:text-[#93c5fd]' : 'h-4 w-4 text-slate-600 dark:text-slate-300'} aria-hidden="true" />
      <label htmlFor="lang-select" className="sr-only">
        Select Language
      </label>
      <select
        id="lang-select"
        value={language}
        onChange={(e) => handleChange(e.target.value as SupportedLanguage)}
        className={
          large
            ? 'rounded-xl border-2 border-[#1e3a5f] bg-white px-4 py-2.5 text-lg font-bold text-[#0f1f3d] dark:border-[#748ffc] dark:bg-[#111f38] dark:text-slate-100'
            : 'rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-800 dark:border-[#243b64] dark:bg-[#101e38] dark:text-slate-200'
        }
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName} ({lang.name})
          </option>
        ))}
      </select>
    </div>
  );
}
