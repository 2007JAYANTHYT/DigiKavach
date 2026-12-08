import { Link } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useLanguage } from '../hooks/useLanguage';

export function Features() {
  const { t } = useLanguage();
  const sections = [
    { title: t('featuresPage.s1Title'), detail: t('featuresPage.s1Desc') },
    { title: t('featuresPage.s2Title'), detail: t('featuresPage.s2Desc') },
    { title: t('featuresPage.s3Title'), detail: t('featuresPage.s3Desc') },
    { title: t('featuresPage.s4Title'), detail: t('featuresPage.s4Desc') },
    { title: t('featuresPage.s5Title'), detail: t('featuresPage.s5Desc') },
    { title: t('featuresPage.s6Title'), detail: t('featuresPage.s6Desc') },
  ];

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('featuresPage.title')}</h1>
            <p className="mt-1 text-slate-600 dark:text-slate-300">{t('featuresPage.subtitle')}</p>
          </div>
          <Link to="/register">
            <Button>{t('featuresPage.cta')}</Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {sections.map((item) => (
            <Card key={item.title}>
              <CardBody className="space-y-2">
                <h2 className="text-lg font-bold text-[#0f1f3d] dark:text-slate-100">{item.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.detail}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
