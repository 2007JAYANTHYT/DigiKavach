import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { AdaptiveLayout } from '../layouts/AdaptiveLayout';
import { LegalNavTabs } from '../components/LegalNavTabs';
import { Card, CardBody } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';

export function Docs() {
  const { isAuthenticated, getDashboardRoute } = useAuth();
  const { t } = useLanguage();

  const sections = [
    { title: t('docsPage.s1Title'), body: t('docsPage.s1Body') },
    { title: t('docsPage.s2Title'), body: t('docsPage.s2Body') },
    { title: t('docsPage.s3Title'), body: t('docsPage.s3Body') },
    { title: t('docsPage.s4Title'), body: t('docsPage.s4Body') },
    { title: t('docsPage.s5Title'), body: t('docsPage.s5Body') },
    { title: t('docsPage.s6Title'), body: t('docsPage.s6Body') },
  ];

  return (
    <AdaptiveLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-indigo-700 dark:text-sky-300">
              <BookOpen className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">{t('nav.docs')}</span>
            </div>
            <h1 className="text-3xl font-bold text-[#0b132b] dark:text-slate-100">{t('docsPage.title')}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('docsPage.subtitle')}</p>
          </div>
          <Link to={isAuthenticated ? getDashboardRoute() : '/login'}>
            <Button size="sm">{isAuthenticated ? t('nav.dashboard') : t('nav.login')}</Button>
          </Link>
        </div>

        <LegalNavTabs />

        <div className="grid gap-5 md:grid-cols-2">
          {sections.map((sec) => (
            <Card key={sec.title} className="dk-card-interactive">
              <CardBody className="space-y-2">
                <h2 className="text-base font-bold text-[#0b132b] dark:text-slate-100">{sec.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{sec.body}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </AdaptiveLayout>
  );
}
