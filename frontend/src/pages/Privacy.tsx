import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { useLanguage } from '../hooks/useLanguage';

export function Privacy() {
  const { t } = useLanguage();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
        <h1 className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('privacyPage.title')}</h1>
        <Card>
          <CardBody className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <p>
              <strong>{t('privacyPage.p1Title')}</strong> {t('privacyPage.p1Body')}
            </p>
            <p>
              <strong>{t('privacyPage.p2Title')}</strong> {t('privacyPage.p2Body')}
            </p>
            <p>
              <strong>{t('privacyPage.p3Title')}</strong> {t('privacyPage.p3Body')}
            </p>
          </CardBody>
        </Card>
      </div>
    </PublicLayout>
  );
}
