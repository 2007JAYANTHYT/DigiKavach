import type { ReactNode } from 'react';
import {
  Award,
  BookOpen,
  Bot,
  FlaskConical,
  Gift,
  HelpCircle,
  LayoutDashboard,
  Link2,
  PhoneCall,
  Scale,
  Settings,
  Shield,
  TrendingUp,
  User,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Sidebar, type NavItem } from '../components/Sidebar';
import { useLanguage } from '../hooks/useLanguage';

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();

  const items: NavItem[] = [
    { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/dashboard/academy', label: t('nav.academy'), icon: BookOpen },
    { to: '/dashboard/scam-lab', label: t('nav.scamLab'), icon: FlaskConical },
    { to: '/dashboard/analyzer', label: t('nav.analyzer'), icon: Bot },
    { to: '/dashboard/link-detector', label: t('nav.linkDetector'), icon: Link2 },
    { to: '/dashboard/quiz', label: t('nav.quiz'), icon: HelpCircle },
    { to: '/dashboard/score', label: t('nav.score'), icon: TrendingUp },
    { to: '/dashboard/achievements', label: t('nav.achievements'), icon: Award },
    { to: '/dashboard/rewards', label: t('nav.rewards'), icon: Gift },
    { to: '/dashboard/emergency', label: t('nav.emergency'), icon: PhoneCall, danger: true },
    { to: '/senior', label: t('nav.seniorMode'), icon: Shield },
    { to: '/dashboard/profile', label: t('nav.profile'), icon: User },
    { to: '/dashboard/settings', label: t('nav.settings'), icon: Settings },
    { to: '/docs', label: t('nav.docs'), icon: BookOpen },
    { to: '/legal', label: t('nav.legal'), icon: Scale },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fc] transition-colors duration-200 dark:bg-[#050a18]">
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row">
        <Sidebar items={items} title={t('sidebar.learningHub')} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-fade-up">{children}</main>
      </div>
    </div>
  );
}
