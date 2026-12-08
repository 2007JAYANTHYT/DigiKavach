import { useEffect, useState } from 'react';
import { DigiKavachLogo } from './DigiKavachLogo';

interface LogoEntrySplashProps {
  forceShow?: boolean;
}

let hasPlayedLaunchSplash = false;

export function LogoEntrySplash({ forceShow = false }: LogoEntrySplashProps) {
  const isTestEnv = import.meta.env.MODE === 'test';
  const [visible, setVisible] = useState<boolean>(() => {
    if (forceShow) return true;
    if (isTestEnv || hasPlayedLaunchSplash) return false;
    return true;
  });
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    hasPlayedLaunchSplash = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const fadeDelay = prefersReduced ? 350 : 1450;
    const hideDelay = prefersReduced ? 550 : 1850;

    const fadeTimer = window.setTimeout(() => setExiting(true), fadeDelay);
    const hideTimer = window.setTimeout(() => setVisible(false), hideDelay);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="DigiKavach app opening animation"
      onClick={() => {
        setExiting(true);
        window.setTimeout(() => setVisible(false), 180);
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#050a18] px-6 text-white transition-opacity duration-300 cursor-pointer select-none ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Ambient Obsidian-Indigo-Cyan radial backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(460px 360px at 50% 44%, rgba(67, 56, 202, 0.34), rgba(14, 165, 233, 0.14) 45%, transparent 72%)',
        }}
      />

      <div className="relative flex flex-col items-center text-center animate-pop-in">
        <div className="rounded-[28px] border border-sky-400/20 bg-[#0b132b]/70 p-4 shadow-2xl animate-shield-aura">
          <DigiKavachLogo size="2xl" showText={false} inverted animated />
        </div>

        <h2 className="mt-6 text-3xl sm:text-4xl font-black tracking-tight animate-fade-up">
          <span className="text-white">Digi</span>
          <span className="bg-gradient-to-r from-[#A5B4FC] via-[#38BDF8] to-[#22D3EE] bg-clip-text text-transparent">
            Kavach
          </span>
        </h2>

        <p className="mt-2 text-xs font-bold uppercase tracking-[0.26em] text-sky-300/90 animate-fade-up">
          Cyber Armor • India
        </p>

        <div className="mt-6 h-1 w-44 overflow-hidden rounded-full bg-slate-800/90">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-[#4338CA] via-[#38BDF8] to-[#10B981] animate-splash-progress" />
        </div>
      </div>
    </div>
  );
}
