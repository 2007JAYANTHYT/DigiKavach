import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { DigiKavachLogo } from './DigiKavachLogo';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-slate-200 dark:border-[#1e2e52] bg-[#050a18] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <DigiKavachLogo size="md" inverted />
            <p className="text-sm text-slate-300">{t('app.tagline')}</p>
            <p className="text-xs text-slate-400">{t('footer.eduDisclaimer')}</p>
            <p className="text-[11px] text-slate-400">{t('legal.grievanceBody')}</p>
          </div>
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-white">{t('footer.platformTitle')}</p>
            <ul className="space-y-1.5 text-slate-300">
              <li><Link to="/features" className="hover:text-white">{t('nav.features')}</Link></li>
              <li><Link to="/about" className="hover:text-white">{t('nav.about')}</Link></li>
              <li><Link to="/docs" className="hover:text-white">{t('footer.docsGuide')}</Link></li>
              <li><Link to="/legal" className="hover:text-white">{t('footer.legalCenter')}</Link></li>
              <li><Link to="/privacy" className="hover:text-white">{t('footer.privacyPolicy')}</Link></li>
              <li><Link to="/terms" className="hover:text-white">{t('footer.termsDisclaimers')}</Link></li>
              <li><Link to="/disclaimer" className="hover:text-white">{t('footer.aiDisclaimer')}</Link></li>
              <li><Link to="/cookies" className="hover:text-white">{t('footer.storagePolicy')}</Link></li>
              <li><Link to="/emergency" className="hover:text-white">{t('nav.emergency')}</Link></li>
            </ul>
          </div>
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-white">{t('footer.officialTitle')}</p>
            <p className="text-slate-300">{t('footer.helplineText')} <strong className="text-white">1930</strong></p>
            <p className="text-slate-300">
              {t('footer.portalLabel')}{' '}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#bac8ff] hover:text-white"
              >
                cybercrime.gov.in
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
