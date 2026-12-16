import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { AdaptiveLayout } from '../layouts/AdaptiveLayout';
import { LegalNavTabs } from '../components/LegalNavTabs';
import { Card, CardBody } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { useLanguage } from '../hooks/useLanguage';

export function Terms() {
  const { t } = useLanguage();
  const sections = [
    ['termsPage.p1Title', 'termsPage.p1Body'],
    ['termsPage.p2Title', 'termsPage.p2Body'],
    ['termsPage.p3Title', 'termsPage.p3Body'],
    ['termsPage.p4Title', 'termsPage.p4Body'],
    ['termsPage.p5Title', 'termsPage.p5Body'],
    ['termsPage.p6Title', 'termsPage.p6Body'],
    ['termsPage.p7Title', 'termsPage.p7Body'],
  ] as const;

  return (
    <AdaptiveLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-[#0b132b] dark:text-slate-100">{t('termsPage.title')}</h1>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-sky-300">
            <FileText className="h-4 w-4" />
            {t('termsPage.lastUpdated')}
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

        <Alert variant="warning" title={t('legal.grievanceTitle')}>
          {t('legal.grievanceBody')}{' '}
          <Link to="/privacy" className="font-semibold underline">
            {t('privacyPage.title')}
          </Link>
        </Alert>
      </div>
    </AdaptiveLayout>
  );
}
