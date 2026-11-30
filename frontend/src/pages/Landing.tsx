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
      title: 'Cyber Safety Academy',
      desc: '20 structured fraud categories covering UPI, QR codes, OTP theft, digital arrest, and SIM swap scams.',
    },
    {
      icon: FlaskConical,
      title: 'Interactive Scam Lab',
      desc: 'Practice spotting fictional scam messages, phishing SMS, and social engineering traps safely.',
    },
    {
      icon: Bot,
      title: 'Consent-First AI Analyzer',
      desc: 'Paste suspicious messages for rule-based and optional AI analysis without storing your raw messages.',
    },
    {
      icon: HelpCircle,
      title: 'Quiz & Safety Score',
      desc: 'Test your knowledge across categories and track measurable learning improvement over time.',
    },
    {
      icon: ShieldAlert,
      title: 'Senior Citizen Protection Mode',
      desc: 'Simplified, high-contrast layout with extra-large buttons and voice guidance in 4 Indian languages.',
    },
    {
      icon: PhoneCall,
      title: 'Emergency Response Guide',
      desc: 'Instant access to India Helpline 1930, cybercrime.gov.in, and step-by-step action checklists.',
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
                Cyber Armor • India
              </p>
              <p className="text-xs text-slate-300">{t('app.tagline')}</p>
            </div>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-4 border-t border-white/15 pt-8 text-sm">
            <div>
              <p className="text-2xl font-bold text-white">20</p>
              <p className="text-slate-300">Digital Scam Categories</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">4</p>
              <p className="text-slate-300">Indian Languages (EN, TE, HI, KN)</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">1930</p>
              <p className="text-slate-300">Official Cyber Helpline Guide</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">0 Raw Storage</p>
              <p className="text-slate-300">Privacy-First Message Analysis</p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-bold text-[#0f1f3d]">Practical Cyber Defense Training</h2>
          <p className="mt-2 text-slate-600">
            Built around real Indian fraud patterns — learn by doing, not just reading static articles.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <Card key={cap.title} className="dk-card-interactive hover:border-[#3b5bdb]/40">
                <CardBody className="space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0f4ff] text-[#3b5bdb]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0f1f3d]">{cap.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{cap.desc}</p>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Who is this for */}
      <section className="bg-white border-y border-slate-200 dark:bg-[#0a1428] dark:border-[#1f3358]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold text-[#0f1f3d] mb-8">{t('landing.whoTitle')}</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="dk-card-interactive border-2 border-slate-200">
              <CardBody className="space-y-3">
                <Award className="h-7 w-7 text-[#3b5bdb]" />
                <h3 className="text-xl font-bold text-[#0f1f3d]">{t('landing.studentTitle')}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{t('landing.studentDesc')}</p>
              </CardBody>
            </Card>
            <Card className="dk-card-interactive border-2 border-[#1e3a5f] dark:border-[#4c6ef5]">
              <CardBody className="space-y-3">
                <Users className="h-7 w-7 text-[#1e3a5f]" />
                <h3 className="text-xl font-bold text-[#0f1f3d]">{t('landing.seniorTitle')}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{t('landing.seniorDesc')}</p>
              </CardBody>
            </Card>
            <Card className="dk-card-interactive border-2 border-slate-200">
              <CardBody className="space-y-3">
                <Globe className="h-7 w-7 text-[#3b5bdb]" />
                <h3 className="text-xl font-bold text-[#0f1f3d]">{t('landing.generalTitle')}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{t('landing.generalDesc')}</p>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
