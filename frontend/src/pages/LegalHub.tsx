import { Link } from 'react-router-dom';
import { BookOpen, Cookie, FileText, Scale, ShieldAlert, ShieldCheck } from 'lucide-react';
import { AdaptiveLayout } from '../layouts/AdaptiveLayout';
import { LegalNavTabs } from '../components/LegalNavTabs';
import { Card, CardBody } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';

export function LegalHub() {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const docs = [
    {
      to: '/privacy',
      icon: ShieldCheck,
      title: t('privacyPage.title'),
      desc: t('legalHubPage.cardPrivacyDesc'),
    },
    {
      to: '/terms',
      icon: FileText,
      title: t('termsPage.title'),
      desc: t('legalHubPage.cardTermsDesc'),
    },
    {
      to: '/docs',
      icon: BookOpen,
      title: t('docsPage.title'),
      desc: t('legalHubPage.cardDocsDesc'),
    },
    {
      to: '/disclaimer',
      icon: ShieldAlert,
      title: t('disclaimerPage.title'),
      desc: t('legalHubPage.cardDisclaimerDesc'),
    },
    {
      to: '/cookies',
      icon: Cookie,
      title: t('cookiesPage.title'),
      desc: t('legalHubPage.cardCookiesDesc'),
    },
  ];

  return (
    <AdaptiveLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-sky-300">
            <Scale className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">{t('nav.legal')}</span>
          </div>
          <h1 className="text-3xl font-bold text-[#0b132b] dark:text-slate-100">{t('legalHubPage.title')}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('legalHubPage.subtitle')}</p>
        </div>

        <LegalNavTabs />

        <div className="grid gap-5 md:grid-cols-2">
          {docs.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to}>
                <Card className="dk-card-interactive h-full hover:border-indigo-500/60 dark:hover:border-sky-400/50">
                  <CardBody className="flex h-full flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-[#132247] dark:text-sky-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="text-lg font-bold text-[#0b132b] dark:text-slate-100">{item.title}</h2>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
                    </div>
                    <span className="text-xs font-bold text-[#4338ca] dark:text-sky-300">
                      {t('legalHubPage.openPage')} →
                    </span>
                  </CardBody>
                </Card>
              </Link>
            );
          })}
        </div>

        <Card variant="info">
          <CardBody className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#0b132b] dark:text-slate-100">
                {t('legalHubPage.dpdpCtaTitle')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {t('legalHubPage.dpdpCtaDesc')}
              </p>
            </div>
            <Link to={isAuthenticated ? '/dashboard/settings' : '/login'} className="shrink-0">
              <Button size="sm" variant="primary">
                {isAuthenticated ? t('legalHubPage.dpdpCtaBtn') : t('nav.login')}
              </Button>
            </Link>
          </CardBody>
        </Card>

        <Alert variant="info" title={t('legal.grievanceTitle')}>
          {t('legal.grievanceBody')}
        </Alert>
      </div>
    </AdaptiveLayout>
  );
}
