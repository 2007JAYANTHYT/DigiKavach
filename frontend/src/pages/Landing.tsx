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
import { useLanguage } from '../hooks/useLanguage';

export function Landing() {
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
      <section className="bg-[#0f1f3d] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
            <div className="max-w-3xl space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#bac8ff]">
                <ShieldCheck className="h-4 w-4" />
                {t('landing.heroBadge')}
              </span>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                {t('landing.heroTitle')}
              </h1>
              <p className="text-lg text-slate-300 leading-relaxed">
                {t('landing.heroDesc')}
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link to="/register">
                  <Button size="lg" variant="secondary">
                    {t('landing.ctaStart')}
                  </Button>
                </Link>
                <Link to="/emergency">
                  <Button size="lg" variant="danger">
                    <PhoneCall className="h-5 w-5" />
                    {t('landing.ctaEmergency')}
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden lg:flex flex-col items-center justify-center rounded-3xl border border-white/15 bg-white/5 p-8 text-center space-y-3 animate-shield-aura">
              <div className="animate-shield-float">
                <DigiKavachLogo size="xl" showText={false} inverted />
              </div>
              <p className="text-2xl font-extrabold tracking-tight text-white">
                Digi<span className="text-[#74c0fc]">Kavach</span>
              </p>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#bac8ff]">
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
          <h2 className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('landingExtra.sectionTitle')}</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">{t('landingExtra.sectionSubtitle')}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <Card key={cap.title} className="dk-card-interactive hover:border-[#3b5bdb]/40">
                <CardBody className="space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0f4ff] text-[#3b5bdb] dark:bg-[#16284a] dark:text-[#74c0fc]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0f1f3d] dark:text-slate-100">{cap.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{cap.desc}</p>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Who is this for */}
      <section className="bg-white border-y border-slate-200 dark:bg-[#0a1428] dark:border-[#1f3358]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100 mb-8">{t('landing.whoTitle')}</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="dk-card-interactive border-2 border-slate-200 dark:border-[#1f3358]">
              <CardBody className="space-y-3">
                <Award className="h-7 w-7 text-[#3b5bdb] dark:text-[#74c0fc]" />
                <h3 className="text-xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('landing.studentTitle')}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t('landing.studentDesc')}</p>
              </CardBody>
            </Card>
            <Card className="dk-card-interactive border-2 border-[#1e3a5f] dark:border-[#4c6ef5]">
              <CardBody className="space-y-3">
                <Users className="h-7 w-7 text-[#1e3a5f] dark:text-[#93c5fd]" />
                <h3 className="text-xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('landing.seniorTitle')}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t('landing.seniorDesc')}</p>
              </CardBody>
            </Card>
            <Card className="dk-card-interactive border-2 border-slate-200 dark:border-[#1f3358]">
              <CardBody className="space-y-3">
                <Globe className="h-7 w-7 text-[#3b5bdb] dark:text-[#74c0fc]" />
                <h3 className="text-xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('landing.generalTitle')}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t('landing.generalDesc')}</p>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
