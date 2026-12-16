import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, Moon, ShieldCheck, Sun, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../features/auth/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function Settings() {
  const { theme, setTheme } = useTheme();
  const { logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [exporting, setExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteErr, setDeleteErr] = useState('');

  const handleExportData = async () => {
    setErrorMsg('');
    setStatusMsg('');
    setExporting(true);
    try {
      const res = await api.get(ENDPOINTS.USERS.EXPORT);
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `digikavach-data-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMsg(t('settings.exportSuccess'));
    } catch {
      setErrorMsg(t('common.loadError'));
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteErr('');
    if (deleteConfirm.trim().toUpperCase() !== 'DELETE') {
      setDeleteErr(t('settings.deleteMismatch'));
      return;
    }
    setDeleting(true);
    try {
      await api.delete(ENDPOINTS.USERS.DELETE_ACCOUNT, {
        data: { confirm_text: 'DELETE' },
      });
      setDeleteOpen(false);
      logout();
      navigate('/login', { replace: true });
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setDeleteErr(detail || t('common.loadError'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0b132b] dark:text-slate-100">{t('settings.title')}</h1>

        {statusMsg && <Alert variant="success">{statusMsg}</Alert>}
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        <Card className="dk-card-interactive">
          <CardBody className="space-y-4">
            <h2 className="font-bold text-[#0b132b] dark:text-slate-100">{t('settings.appearanceTitle')}</h2>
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
            <h2 className="font-bold text-[#0b132b] dark:text-slate-100">{t('settings.languageTitle')}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('settings.languageDesc')}</p>
            <LanguageSwitcher />
          </CardBody>
        </Card>

        <Card className="dk-card-interactive">
          <CardBody className="space-y-3">
            <h2 className="font-bold text-[#0b132b] dark:text-slate-100">{t('settings.seniorTitle')}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('settings.seniorDesc')}</p>
            <Link to="/senior">
              <Button variant="outline">{t('settings.openSenior')}</Button>
            </Link>
          </CardBody>
        </Card>

        <Card className="dk-card-interactive">
          <CardBody className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-sky-300" />
              <h2 className="font-bold text-[#0b132b] dark:text-slate-100">{t('settings.dataRightsTitle')}</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('settings.dataRightsDesc')}</p>

            <div className="flex flex-wrap gap-3">
              <Button variant="outline" isLoading={exporting} onClick={() => void handleExportData()}>
                <Download className="h-4 w-4" />
                <span>{t('settings.exportBtn')}</span>
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setDeleteConfirm('');
                  setDeleteErr('');
                  setDeleteOpen(true);
                }}
              >
                <Trash2 className="h-4 w-4" />
                <span>{t('settings.deleteBtn')}</span>
              </Button>
            </div>

            <div className="border-t border-slate-100 dark:border-[#1e2e52] pt-3 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <p className="font-semibold text-slate-700 dark:text-slate-200">{t('settings.legalLinksTitle')}</p>
              <div className="flex flex-wrap gap-4">
                <Link to="/legal" className="text-indigo-700 dark:text-sky-300 underline font-semibold">
                  {t('footer.legalCenter')}
                </Link>
                <Link to="/docs" className="text-indigo-700 dark:text-sky-300 underline font-semibold">
                  {t('footer.docsGuide')}
                </Link>
                <Link to="/privacy" className="text-indigo-700 dark:text-sky-300 underline">
                  {t('legal.privacyLink')}
                </Link>
                <Link to="/terms" className="text-indigo-700 dark:text-sky-300 underline">
                  {t('legal.termsLink')}
                </Link>
                <Link to="/disclaimer" className="text-indigo-700 dark:text-sky-300 underline">
                  {t('footer.aiDisclaimer')}
                </Link>
                <Link to="/cookies" className="text-indigo-700 dark:text-sky-300 underline">
                  {t('footer.storagePolicy')}
                </Link>
                <Link to="/dashboard/emergency" className="text-[#e03131] dark:text-red-400 underline">
                  {t('nav.emergency')}
                </Link>
              </div>
              <p>{t('legal.grievanceBody')}</p>
            </div>
          </CardBody>
        </Card>
      </div>

      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t('settings.deleteModalTitle')}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {t('settings.deleteModalBody')}
          </p>
          {deleteErr && <Alert variant="error">{deleteErr}</Alert>}
          <Input
            label={t('settings.deleteConfirmLabel')}
            placeholder="DELETE"
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
          />
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="danger" isLoading={deleting} onClick={() => void handleDeleteAccount()}>
              {t('settings.deleteConfirmBtn')}
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
