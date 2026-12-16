import { NavLink } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { cn } from '../utils/helpers';

export function LegalNavTabs() {
  const { t } = useLanguage();
  const tabs = [
    { to: '/legal', label: t('nav.legal') },
    { to: '/docs', label: t('nav.docs') },
    { to: '/privacy', label: t('footer.privacyPolicy') },
    { to: '/terms', label: t('footer.termsDisclaimers') },
    { to: '/disclaimer', label: t('footer.aiDisclaimer') },
    { to: '/cookies', label: t('footer.storagePolicy') },
  ];

  return (
    <nav className="flex flex-wrap gap-2 pb-2" aria-label="Legal & documentation pages">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end
          className={({ isActive }) =>
            cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
              isActive
                ? 'border-[#1b2a63] bg-gradient-to-r from-[#121f4a] to-[#4338ca] text-white dark:border-sky-400/60 dark:from-[#4338ca] dark:to-[#0284c7]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-indigo-50/70 dark:border-[#1e2e52] dark:bg-[#0c162d] dark:text-slate-200 dark:hover:bg-[#132247]'
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
