import { useCallback, useEffect, useRef, useState } from 'react';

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
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dismissedRef = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setExiting(true);
    window.setTimeout(() => setVisible(false), 260);
  }, []);

  useEffect(() => {
    if (!visible) return;
    hasPlayedLaunchSplash = true;
    dismissedRef.current = false;

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const reducedTimer = window.setTimeout(dismiss, 550);
      return () => window.clearTimeout(reducedTimer);
    }

    const vid = videoRef.current;
    if (!isTestEnv && vid && typeof vid.play === 'function') {
      try {
        void Promise.resolve(vid.play()).catch(() => {});
      } catch {
        // Ignore restricted WebView autoplay promise errors
      }
    }

    // Safety timeout in case a restricted WebView fails to emit video 'ended'
    const fallbackTimer = window.setTimeout(dismiss, 3800);
    return () => window.clearTimeout(fallbackTimer);
  }, [dismiss, isTestEnv, visible]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="DigiKavach app opening animation"
      onClick={dismiss}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black transition-opacity duration-300 cursor-pointer select-none ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <video
        ref={videoRef}
        src="/brand/intro.mp4"
        poster="/brand/logo.png"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={dismiss}
        onError={dismiss}
        className="h-full w-full max-w-[540px] object-contain"
      />
    </div>
  );
}
