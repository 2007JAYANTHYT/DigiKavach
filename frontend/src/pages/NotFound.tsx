import { Link } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { Button } from '../components/ui/Button';
import { useLanguage } from '../hooks/useLanguage';

export function NotFound() {
  const { t } = useLanguage();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <p className="text-6xl font-extrabold text-[#0f1f3d] dark:text-slate-100">404</p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t('landingExtra.notFoundTitle')}</h1>
        <p className="text-slate-600 dark:text-slate-300">{t('landingExtra.notFoundDesc')}</p>
        <Link to="/">
          <Button>{t('landingExtra.returnHome')}</Button>
        </Link>
      </div>
    </PublicLayout>
  );
}
