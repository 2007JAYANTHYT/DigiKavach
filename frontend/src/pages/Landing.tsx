import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Bot,
  FlaskConical,
  Globe,
  HelpCircle,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Button } from '../components/ui/Button';
import { Card, CardBody } from '../components/ui/Card';
import { DigiKavachLogo } from '../components/DigiKavachLogo';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';

export function Landing() {
  const { isAuthenticated, getDashboardRoute } = useAuth();
  const { t } = useLanguage();

  const capabilities = [
    {
      icon: BookOpen,
      title: t('landingExtra.capAcademyTitle'),
      desc: t('landingExtra.capAcademyDesc'),
    },
    {
      icon: FlaskConical,
      title: t('landingExtra.capLabTitle'),
      desc: t('landingExtra.capLabDesc'),
    },
    {
      icon: Bot,
      title: t('landingExtra.capAnalyzerTitle'),
      desc: t('landingExtra.capAnalyzerDesc'),
    },
    {
      icon: HelpCircle,
      title: t('landingExtra.capQuizTitle'),
      desc: t('landingExtra.capQuizDesc'),
    },
    {
      icon: ShieldAlert,
      title: t('landingExtra.capSeniorTitle'),
      desc: t('landingExtra.capSeniorDesc'),
    },
    {
      icon: PhoneCall,
      title: t('landingExtra.capEmergencyTitle'),
      desc: t('landingExtra.capEmergencyDesc'),
    },
  ];

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="dk-mesh-hero text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
            <div className="max-w-3xl space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-sky-200 backdrop-blur-sm">
                <ShieldCheck className="h-4 w-4 text-sky-300" />
                {t('landing.heroBadge')}
              </span>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                {t('landing.heroTitle')}
              </h1>
              <p className="text-lg text-slate-300 leading-relaxed">
                {t('landing.heroDesc')}
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                {isAuthenticated ? (
                  <Link to={getDashboardRoute()}>
                    <Button size="lg" variant="secondary">
                      {t('nav.dashboard')}
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login">
                      <Button size="lg" variant="secondary">
                        {t('nav.login')}
                      </Button>
                    </Link>
                    <Link to="/register">
                      <Button
                        size="lg"
                        className="border border-sky-300/35 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
                      >
                        {t('landing.ctaStart')}
                      </Button>
                    </Link>
                  </>
                )}
                <Link to="/emergency">
                  <Button size="lg" variant="danger">
                    <PhoneCall className="h-5 w-5" />
                    {t('landing.ctaEmergency')}
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden lg:flex flex-col items-center justify-center rounded-3xl border border-sky-400/20 bg-[#0b132b]/70 p-8 text-center space-y-3 backdrop-blur-md animate-shield-aura">
              <div className="animate-shield-float">
                <DigiKavachLogo size="xl" showText={false} inverted animated />
              </div>
              <p className="text-2xl font-extrabold tracking-tight text-white">
                Digi<span className="bg-gradient-to-r from-[#A5B4FC] to-[#38BDF8] bg-clip-text text-transparent">Kavach</span>
              </p>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-sky-300">
                {t('landingExtra.shieldSub')}
              </p>
              <p className="text-xs text-slate-300">{t('app.tagline')}</p>
            </div>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-4 border-t border-white/15 pt-8 text-sm">
            <div>
              <p className="text-2xl font-bold text-white">20</p>
              <p className="text-slate-300">{t('landingExtra.statCats')}</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">4</p>
              <p className="text-slate-300">{t('landingExtra.statLangs')}</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">1930</p>
              <p className="text-slate-300">{t('landingExtra.statHelpline')}</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{t('landingExtra.statPrivacyValue')}</p>
              <p className="text-slate-300">{t('landingExtra.statPrivacyLabel')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-bold text-[#0b132b] dark:text-slate-100">{t('landingExtra.sectionTitle')}</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">{t('landingExtra.sectionSubtitle')}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <Card key={cap.title} className="dk-card-interactive hover:border-indigo-400/50 dark:hover:border-sky-400/40">
                <CardBody className="space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-[#132247] dark:text-sky-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0b132b] dark:text-slate-100">{cap.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{cap.desc}</p>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Who is this for */}
      <section className="bg-white border-y border-slate-200/80 dark:bg-[#081024] dark:border-[#1e2e52]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold text-[#0b132b] dark:text-slate-100 mb-8">{t('landing.whoTitle')}</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="dk-card-interactive border-2 border-slate-200 dark:border-[#1e2e52]">
              <CardBody className="space-y-3">
                <Award className="h-7 w-7 text-indigo-600 dark:text-sky-300" />
                <h3 className="text-xl font-bold text-[#0b132b] dark:text-slate-100">{t('landing.studentTitle')}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t('landing.studentDesc')}</p>
              </CardBody>
            </Card>
            <Card className="dk-card-interactive border-2 border-indigo-600 dark:border-sky-400">
              <CardBody className="space-y-3">
                <Users className="h-7 w-7 text-indigo-700 dark:text-sky-300" />
                <h3 className="text-xl font-bold text-[#0b132b] dark:text-slate-100">{t('landing.seniorTitle')}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t('landing.seniorDesc')}</p>
              </CardBody>
            </Card>
            <Card className="dk-card-interactive border-2 border-slate-200 dark:border-[#1e2e52]">
              <CardBody className="space-y-3">
                <Globe className="h-7 w-7 text-indigo-600 dark:text-sky-300" />
                <h3 className="text-xl font-bold text-[#0b132b] dark:text-slate-100">{t('landing.generalTitle')}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t('landing.generalDesc')}</p>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
