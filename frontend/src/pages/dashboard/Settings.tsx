import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';
import { Button } from '../../components/ui/Button';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../hooks/useLanguage';

export function Settings() {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('settings.title')}</h1>

        <Card className="dk-card-interactive">
          <CardBody className="space-y-4">
            <h2 className="font-bold text-[#0f1f3d] dark:text-slate-100">{t('settings.appearanceTitle')}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('settings.appearanceDesc')}</p>
            <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
              <Button
                variant={theme === 'light' ? 'primary' : 'outline'}
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
              >
                <Sun className="h-4 w-4 text-amber-400" />
                <span>{t('settings.dayMode')}</span>
              </Button>
              <Button
                variant={theme === 'dark' ? 'primary' : 'outline'}
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
              >
                <Moon className="h-4 w-4" />
                <span>{t('settings.nightMode')}</span>
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card className="dk-card-interactive">
          <CardBody className="space-y-4">
            <h2 className="font-bold text-[#0f1f3d] dark:text-slate-100">{t('settings.languageTitle')}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('settings.languageDesc')}</p>
            <LanguageSwitcher />
          </CardBody>
        </Card>

        <Card className="dk-card-interactive">
          <CardBody className="space-y-3">
            <h2 className="font-bold text-[#0f1f3d] dark:text-slate-100">{t('settings.seniorTitle')}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('settings.seniorDesc')}</p>
            <Link to="/senior">
              <Button variant="outline">{t('settings.openSenior')}</Button>
            </Link>
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
