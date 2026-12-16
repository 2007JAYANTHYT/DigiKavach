import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { AdaptiveLayout } from '../layouts/AdaptiveLayout';
import { LegalNavTabs } from '../components/LegalNavTabs';
import { Card, CardBody } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { useLanguage } from '../hooks/useLanguage';

export function Privacy() {
  const { t } = useLanguage();
  const sections = [
    ['privacyPage.p1Title', 'privacyPage.p1Body'],
    ['privacyPage.p2Title', 'privacyPage.p2Body'],
    ['privacyPage.p3Title', 'privacyPage.p3Body'],
    ['privacyPage.p4Title', 'privacyPage.p4Body'],
    ['privacyPage.p5Title', 'privacyPage.p5Body'],
    ['privacyPage.p6Title', 'privacyPage.p6Body'],
    ['privacyPage.p7Title', 'privacyPage.p7Body'],
  ] as const;

  return (
    <AdaptiveLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-[#0b132b] dark:text-slate-100">{t('privacyPage.title')}</h1>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-sky-300">
            <ShieldCheck className="h-4 w-4" />
            {t('privacyPage.lastUpdated')}
          </p>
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
          <Link to="/terms" className="font-semibold underline">
            {t('termsPage.title')}
          </Link>
        </Alert>
      </div>
    </AdaptiveLayout>
  );
}
