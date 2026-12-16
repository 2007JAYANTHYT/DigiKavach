import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { AdaptiveLayout } from '../layouts/AdaptiveLayout';
import { LegalNavTabs } from '../components/LegalNavTabs';
import { Card, CardBody } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { useLanguage } from '../hooks/useLanguage';

export function Disclaimer() {
  const { t } = useLanguage();
  const sections = [
    ['disclaimerPage.d1Title', 'disclaimerPage.d1Body'],
    ['disclaimerPage.d2Title', 'disclaimerPage.d2Body'],
    ['disclaimerPage.d3Title', 'disclaimerPage.d3Body'],
    ['disclaimerPage.d4Title', 'disclaimerPage.d4Body'],
  ] as const;

  return (
    <AdaptiveLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-300">
            <ShieldAlert className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">{t('footer.aiDisclaimer')}</span>
          </div>
          <h1 className="text-3xl font-bold text-[#0b132b] dark:text-slate-100">{t('disclaimerPage.title')}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('disclaimerPage.subtitle')}</p>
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

        <Alert variant="warning" title={t('aboutPage.discTitle')}>
          {t('aboutPage.discBody')}{' '}
          <Link to="/emergency" className="font-semibold underline">
            {t('nav.emergency')}
          </Link>
        </Alert>
      </div>
    </AdaptiveLayout>
  );
}
