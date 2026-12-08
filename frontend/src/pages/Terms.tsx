import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { useLanguage } from '../hooks/useLanguage';

export function Terms() {
  const { t } = useLanguage();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('termsPage.title')}</h1>
        <Card>
          <CardBody className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <p>
              <strong>{t('termsPage.p1Title')}</strong> {t('termsPage.p1Body')}
            </p>
            <p>
              <strong>{t('termsPage.p2Title')}</strong> {t('termsPage.p2Body')}
            </p>
            <p>
              <strong>{t('termsPage.p3Title')}</strong> {t('termsPage.p3Body')}
            </p>
            <p>
              <strong>{t('termsPage.p4Title')}</strong> {t('termsPage.p4Body')}
            </p>
          </CardBody>
        </Card>
      </div>
    </PublicLayout>
  );
}
