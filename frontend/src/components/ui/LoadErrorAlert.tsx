import { RefreshCw } from 'lucide-react';
import { Alert } from './Alert';
import { Button } from './Button';
import { useLanguage } from '../../hooks/useLanguage';

export function LoadErrorAlert({ onRetry }: { onRetry: () => void }) {
  const { t } = useLanguage();
  return (
    <Alert variant="error">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span>{t('common.loadError')}</span>
        <Button size="sm" variant="outline" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          {t('common.retry')}
        </Button>
      </div>
    </Alert>
  );
}
