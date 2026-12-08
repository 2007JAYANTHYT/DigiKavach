import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import axios from 'axios';
import en from '../translations/en.json';
import te from '../translations/te.json';
import hi from '../translations/hi.json';
import kn from '../translations/kn.json';
import App from '../App';
import { performSingleFlightRefresh } from '../services/api';
import { sanitizeExternalUrl } from '../utils/helpers';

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

  it('redirects unauthenticated users away from protected /dashboard and /admin routes', async () => {
    window.history.pushState({}, '', '/admin');
    render(<App />);
    expect(await screen.findByText(/Welcome Back to DigiKavach/i)).toBeInTheDocument();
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
      'common',
      'authExtra',
      'adminConsole',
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

  it('keeps login page locked to Day Mode without erasing saved Night Mode preference', () => {
    localStorage.setItem('theme', JSON.stringify('dark'));
    window.history.pushState({}, '', '/login');
    const { unmount } = render(<App />);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(screen.queryByRole('button', { name: /Switch to Night Mode/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Switch to Day Mode/i })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('theme') || '""')).toBe('dark');

    unmount();
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    localStorage.removeItem('theme');
    document.documentElement.classList.remove('dark');
  });

  it('preserves auth session on transient network error and clears only on explicit 401/403', async () => {
    localStorage.setItem('user', JSON.stringify({ id: 'u1', email: 'u@example.com' }));
    localStorage.setItem('access_token', 'old-access');
    localStorage.setItem('refresh_token', 'valid-refresh');

    const postSpy = vi.spyOn(axios, 'post').mockRejectedValueOnce(new Error('Network Error'));
    await expect(performSingleFlightRefresh()).rejects.toThrow('Network Error');
    expect(localStorage.getItem('refresh_token')).toBe('valid-refresh');
    expect(localStorage.getItem('access_token')).toBe('old-access');

    postSpy.mockRejectedValueOnce({ response: { status: 401 } });
    await expect(performSingleFlightRefresh()).rejects.toBeTruthy();
    expect(localStorage.getItem('refresh_token')).toBeNull();
    expect(localStorage.getItem('access_token')).toBeNull();
    postSpy.mockRestore();
  });

  it('sanitizes unsafe external URL schemes to prevent javascript/data XSS', () => {
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBe('https://cybercrime.gov.in/');
    expect(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>')).toBe('https://cybercrime.gov.in/');
    expect(sanitizeExternalUrl('https://sancharsaathi.gov.in/')).toBe('https://sancharsaathi.gov.in/');
  });

  it('recovers non-JSON language preference values and updates document lang cleanly', () => {
    localStorage.setItem('language', 'te');
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(document.documentElement.lang).toBe('te');
    expect(screen.getAllByText(/మోసాలు మీకు హాని చేయకముందే గుర్తించండి/i).length).toBeGreaterThan(0);
    localStorage.removeItem('language');
    document.documentElement.lang = 'en';
  });

  it('auto-resumes signed-in user straight into dashboard on app reopen without login prompt', async () => {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ sub: 'u-resume', exp: Math.floor(Date.now() / 1000) + 3600 }));
    const validJwt = `${header}.${payload}.sig`;
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 'u-resume', email: 'resumed@example.com', name: 'Ananya', role: 'student', language: 'en' })
    );
    localStorage.setItem('access_token', validJwt);
    localStorage.setItem('refresh_token', validJwt);

    window.history.pushState({}, '', '/');
    render(<App />);
    expect(await screen.findByText(/Welcome back, Ananya/i)).toBeInTheDocument();

    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  });
});
