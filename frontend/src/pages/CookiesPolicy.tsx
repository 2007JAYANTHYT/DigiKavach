import { Link } from 'react-router-dom';
import { Cookie } from 'lucide-react';
import { AdaptiveLayout } from '../layouts/AdaptiveLayout';
import { LegalNavTabs } from '../components/LegalNavTabs';
import { Card, CardBody } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { useLanguage } from '../hooks/useLanguage';

export function CookiesPolicy() {
  const { t } = useLanguage();
  const sections = [
    ['cookiesPage.c1Title', 'cookiesPage.c1Body'],
    ['cookiesPage.c2Title', 'cookiesPage.c2Body'],
    ['cookiesPage.c3Title', 'cookiesPage.c3Body'],
  ] as const;

  return (
    <AdaptiveLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-sky-300">
            <Cookie className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">{t('footer.storagePolicy')}</span>
          </div>
          <h1 className="text-3xl font-bold text-[#0b132b] dark:text-slate-100">{t('cookiesPage.title')}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('cookiesPage.subtitle')}</p>
        </div>

        <LegalNavTabs />

        <Card>
          <CardBody className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {sections.map(([titleKey, bodyKey]) => (
              <p key={titleKey}>
                <strong className="text-[#0b132b] dark:text-slate-100">{t(titleKey)}</strong>{' '}
                {t(bodyKey)}
              </p>
            ))}
          </CardBody>
        </Card>

        <Alert variant="info" title={t('legal.grievanceTitle')}>
          {t('legal.grievanceBody')}{' '}
          <Link to="/privacy" className="font-semibold underline">
            {t('footer.privacyPolicy')}
          </Link>
        </Alert>
      </div>
    </AdaptiveLayout>
  );
}
