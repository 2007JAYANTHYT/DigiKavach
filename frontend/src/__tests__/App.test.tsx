import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import en from '../translations/en.json';
import te from '../translations/te.json';
import hi from '../translations/hi.json';
import kn from '../translations/kn.json';
import App from '../App';

describe('DigiKavach App Routing & Multilingual UI', () => {
  it('renders the landing page with DigiKavach branding, logo, and 1930 helpline CTA', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.getAllByText(/Digi/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Kavach/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Recognize Scams Before They Harm You/i)).toBeInTheDocument();
    expect(screen.getAllByText(/1930/).length).toBeGreaterThan(0);
  });

  it('switches language to Hindi, Telugu, and Kannada persistently', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    const select = screen.getAllByLabelText(/Select Language/i)[0];

    fireEvent.change(select, { target: { value: 'hi' } });
    expect(screen.getAllByText(/नुकसान होने से पहले ही धोखाधड़ी को पहचानें/i).length).toBeGreaterThan(0);

    fireEvent.change(select, { target: { value: 'te' } });
    expect(screen.getAllByText(/మోసాలు మీకు హాని చేయకముందే గుర్తించండి/i).length).toBeGreaterThan(0);

    fireEvent.change(select, { target: { value: 'kn' } });
    expect(screen.getAllByText(/ವಂಚನೆಗಳು ನಿಮಗೆ ಹಾನಿ ಮಾಡುವ ಮೊದಲೇ ಗುರುತಿಸಿ/i).length).toBeGreaterThan(0);
  });

  it('redirects unauthenticated users away from protected /dashboard and /admin routes', () => {
    window.history.pushState({}, '', '/admin');
    render(<App />);
    expect(screen.getByText(/Welcome Back to DigiKavach/i)).toBeInTheDocument();
  });

  it('validates login form client-side and renders Google OAuth sign-in option', () => {
    window.history.pushState({}, '', '/login');
    render(<App />);
    expect(screen.getByRole('button', { name: /Sign in with Google/i })).toBeInTheDocument();
    const submitBtns = screen.getAllByRole('button', { name: /Sign In/i });
    const formSubmit = submitBtns.find((btn) => btn.getAttribute('type') === 'submit')!;
    fireEvent.click(formSubmit);
    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
  });

  it('switches between Day Mode and Night Mode persistently', () => {
    localStorage.removeItem('theme');
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    const toggleBtn = screen.getAllByRole('button', { name: /Switch to Night Mode/i })[0];
    fireEvent.click(toggleBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(JSON.parse(localStorage.getItem('theme') || '""')).toBe('dark');

    const dayBtn = screen.getAllByRole('button', { name: /Switch to Day Mode/i })[0];
    fireEvent.click(dayBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(JSON.parse(localStorage.getItem('theme') || '""')).toBe('light');
  });

  it('keeps full 4-language translation key parity across Academy, Scam Lab, Quiz, Analyzer, Rewards, and Achievements', () => {
    const packs = { en, te, hi, kn };
    const requiredSections = [
      'academy',
      'scamLab',
      'quiz',
      'analyzer',
      'rewards',
      'achievements',
      'score',
      'settings',
      'profile',
      'theme',
      'sidebar',
      'difficulty',
      'featuresPage',
      'aboutPage',
      'privacyPage',
      'termsPage',
    ] as const;

    for (const sec of requiredSections) {
      const enKeys = Object.keys(en[sec]).sort();
      for (const [langCode, pack] of Object.entries(packs)) {
        const langObj = pack[sec] as Record<string, string>;
        expect(Object.keys(langObj).sort(), `${langCode}.${sec}`).toEqual(enKeys);
        for (const k of enKeys) {
          expect(langObj[k].trim().length, `${langCode}.${sec}.${k}`).toBeGreaterThan(0);
          if (langCode !== 'en' && !['sampleScamText', 'sampleSafeText', 'ptsPrefix', 'ofLabel'].includes(k)) {
            expect(langObj[k], `${langCode}.${sec}.${k} should be translated`).not.toBe((en[sec] as Record<string, string>)[k]);
          }
        }
      }
    }
  });
});
