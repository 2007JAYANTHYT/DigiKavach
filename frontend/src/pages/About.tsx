import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { useLanguage } from '../hooks/useLanguage';

export function About() {
  const { t } = useLanguage();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('aboutPage.title')}</h1>
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{t('aboutPage.intro')}</p>

        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('aboutPage.approachTitle')}</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <li>{t('aboutPage.li1')}</li>
              <li>{t('aboutPage.li2')}</li>
              <li>{t('aboutPage.li3')}</li>
              <li>{t('aboutPage.li4')}</li>
              <li>{t('aboutPage.li5')}</li>
            </ul>
          </CardBody>
        </Card>

        <Alert variant="warning" title={t('aboutPage.discTitle')}>
          {t('aboutPage.discBody')}
        </Alert>
      </div>
    </PublicLayout>
  );
}
