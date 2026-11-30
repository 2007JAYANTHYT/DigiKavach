import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { DigiKavachLogo } from './DigiKavachLogo';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-slate-200 bg-[#0f1f3d] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <DigiKavachLogo size="md" inverted />
            <p className="text-sm text-slate-300">{t('app.tagline')}</p>
            <p className="text-xs text-slate-400">
              Educational digital safety & fraud awareness platform. Not affiliated with any bank or government agency.
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-white">Platform</p>
            <ul className="space-y-1.5 text-slate-300">
              <li><Link to="/features" className="hover:text-white">{t('nav.features')}</Link></li>
              <li><Link to="/about" className="hover:text-white">{t('nav.about')}</Link></li>
              <li><Link to="/emergency" className="hover:text-white">{t('nav.emergency')}</Link></li>
              <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms & Disclaimers</Link></li>
            </ul>
          </div>
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-white">Official India Resources</p>
            <p className="text-slate-300">National Cyber Crime Helpline: <strong className="text-white">1930</strong></p>
            <p className="text-slate-300">
              Portal:{' '}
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
