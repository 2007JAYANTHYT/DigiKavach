import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import en from '../translations/en.json';
import te from '../translations/te.json';
import hi from '../translations/hi.json';
import kn from '../translations/kn.json';
import App from '../App';
import { DigiKavachLogo } from '../components/DigiKavachLogo';
import { LogoEntrySplash } from '../components/LogoEntrySplash';
import { CyberChatWidget } from '../components/CyberChatWidget';
import { Academy } from '../pages/dashboard/Academy';
import { ScamLab } from '../pages/dashboard/ScamLab';
import { LinkDetector } from '../pages/dashboard/LinkDetector';
import { LanguageProvider } from '../contexts/LanguageContext';
import { AuthProvider } from '../features/auth/AuthContext';
import api, { performSingleFlightRefresh } from '../services/api';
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
      'linkDetector',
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
      'legalHubPage',
      'docsPage',
      'disclaimerPage',
      'cookiesPage',
      'legal',
      'chatbot',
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
    expect(screen.queryByText(/Start Learning Free/i)).not.toBeInTheDocument();

    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  });

  it('keeps user authenticated with stored user and refresh token even before access token refresh finishes', async () => {
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 'u-ref', email: 'ref@example.com', name: 'Karthik', role: 'student', language: 'en' })
    );
    localStorage.removeItem('access_token');
    localStorage.setItem('refresh_token', 'valid-refresh-token');
    const postSpy = vi.spyOn(axios, 'post').mockRejectedValue(new Error('Network Error'));

    window.history.pushState({}, '', '/');
    render(<App />);
    expect(await screen.findByText(/Welcome back, Karthik/i, {}, { timeout: 3000 })).toBeInTheDocument();

    postSpy.mockRestore();
    localStorage.removeItem('user');
    localStorage.removeItem('refresh_token');
  });

  it('renders 1:1 square DigiKavach logo and video LogoEntrySplash animation', () => {
    const { container } = render(<DigiKavachLogo size="lg" />);
    const logoImg = container.querySelector('img');
    expect(logoImg).toBeInTheDocument();
    expect(logoImg?.getAttribute('src')).toBe('/brand/logo.png');
    expect(logoImg?.getAttribute('width')).toBe(logoImg?.getAttribute('height'));
    expect(logoImg?.className).toContain('aspect-square');

    const splashRender = render(<LogoEntrySplash forceShow />);
    const splash = screen.getByRole('status', { name: /DigiKavach app opening animation/i });
    const videoEl = splashRender.container.querySelector('video');
    expect(splash).toBeInTheDocument();
    expect(videoEl).toBeInTheDocument();
    expect(videoEl?.getAttribute('src')).toBe('/brand/intro.mp4');
    expect(videoEl?.getAttribute('poster')).toBe('/brand/logo.png');
    fireEvent.click(splash);
  });

  it('shows visible error alert in ScamLab when evaluation fails instead of failing silently', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const getSpy = vi.spyOn(api, 'get').mockResolvedValue({
      data: [
        {
          id: 'sc-1',
          category_id: 'cat-1',
          title: 'Fake KYC SMS',
          difficulty: 'beginner',
          scenario_data: JSON.stringify({
            channel: 'SMS',
            sender: 'VM-KYCDEM',
            fictional_message: 'Your KYC is expiring. Tap link now.',
            choices: [
              { action: 'reported', label: 'Report & block sender' },
              { action: 'fell_for_it', label: 'Click link immediately' },
            ],
            correct_action: 'reported',
            explanation: 'Banks never ask for OTP or KYC via SMS links.',
          }),
          points_reward: 15,
        },
      ],
    });
    const postSpy = vi.spyOn(api, 'post').mockRejectedValueOnce({
      response: { data: { detail: 'Simulated evaluation error' } },
    });

    render(
      <QueryClientProvider client={qc}>
        <LanguageProvider>
          <AuthProvider>
            <MemoryRouter>
              <ScamLab />
            </MemoryRouter>
          </AuthProvider>
        </LanguageProvider>
      </QueryClientProvider>
    );

    const choiceBtn = await screen.findByRole('button', { name: /Report & block sender/i });
    fireEvent.click(choiceBtn);
    fireEvent.click(screen.getByRole('button', { name: /Evaluate My Response/i }));

    expect(await screen.findByText(/Simulated evaluation error/i)).toBeInTheDocument();
    getSpy.mockRestore();
    postSpy.mockRestore();
  });

  it('lists Cyber Academy categories inside a select drop box and lets signed-in users open CyberChatWidget', async () => {
    const validPayload = btoa(JSON.stringify({ sub: 'u-chat', exp: Math.floor(Date.now() / 1000) + 3600 }));
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 'u-chat', email: 'chat@example.com', name: 'Riya', role: 'student', language: 'en' })
    );
    localStorage.setItem('access_token', `hdr.${validPayload}.sig`);
    localStorage.setItem('refresh_token', `hdr.${validPayload}.sig`);

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const getSpy = vi.spyOn(api, 'get').mockImplementation(async (url: string) => {
      if (url.includes('/learning/categories')) {
        return { data: [{ id: 'cat-upi', name: 'UPI Fraud', slug: 'upi-fraud', description: 'UPI safety' }] };
      }
      if (url.includes('/learning/modules')) {
        return {
          data: [
            { id: 'mod-1', category_id: 'cat-upi', title: 'UPI Safety Basics', difficulty: 'beginner', duration_minutes: 5, content: '{}' },
          ],
        };
      }
      return { data: [] };
    });
    const postSpy = vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: { reply: 'Never share your UPI PIN to receive funds.', mode: 'nvidia_ai' },
    });

    render(
      <QueryClientProvider client={qc}>
        <LanguageProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/dashboard/academy']}>
              <Academy />
              <CyberChatWidget />
            </MemoryRouter>
          </AuthProvider>
        </LanguageProvider>
      </QueryClientProvider>
    );

    const catSelect = await screen.findByLabelText(/Filter by Scam Category/i);
    expect(catSelect.tagName.toLowerCase()).toBe('select');
    expect(screen.getByRole('option', { name: /UPI Fraud/i })).toBeInTheDocument();

    const chatBtn = screen.getByRole('button', { name: /Ask Kavach AI/i });
    fireEvent.click(chatBtn);

    const chatInput = await screen.findByPlaceholderText(/Ask a cyber safety question/i);
    fireEvent.change(chatInput, { target: { value: 'Is UPI PIN required to receive money?' } });
    fireEvent.click(screen.getByRole('button', { name: /^Send$/i }));

    expect(await screen.findByText(/Never share your UPI PIN to receive funds/i)).toBeInTheDocument();

    getSpy.mockRestore();
    postSpy.mockRestore();
    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  });

  it('requires legal policy consent checkbox before creating an account on Register', () => {
    window.history.pushState({}, '', '/register');
    render(<App />);

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Ananya' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'ananya@example.com' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'StrongPass@123' } });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), { target: { value: 'StrongPass@123' } });

    const createBtn = screen.getByRole('button', { name: /Create Account/i });
    fireEvent.click(createBtn);
    expect(screen.getByText(/Please agree to the Privacy Policy/i)).toBeInTheDocument();
  });

  it('renders dedicated /legal, /docs, /privacy, /terms, /disclaimer, and /cookies pages seamlessly inside both public and signed-in views', async () => {
    for (const [path, headingRe] of [
      ['/legal', /Legal, Compliance & Documentation Hub/i],
      ['/docs', /DigiKavach App Documentation & User Guide/i],
      ['/privacy', /Privacy & Data Protection/i],
      ['/terms', /Terms & Educational Disclaimers/i],
      ['/disclaimer', /AI Transparency & Educational Disclaimers/i],
      ['/cookies', /Storage, Cookies & Android App Permissions/i],
    ] as const) {
      window.history.pushState({}, '', path);
      const { unmount } = render(<App />);
      expect(await screen.findByRole('heading', { name: headingRe })).toBeInTheDocument();
      unmount();
    }

    const validPayload = btoa(JSON.stringify({ sub: 'u-leg', exp: Math.floor(Date.now() / 1000) + 3600 }));
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 'u-leg', email: 'legal@example.com', name: 'Meera', role: 'student', language: 'en' })
    );
    localStorage.setItem('access_token', `hdr.${validPayload}.sig`);
    localStorage.setItem('refresh_token', `hdr.${validPayload}.sig`);

    window.history.pushState({}, '', '/legal');
    render(<App />);
    expect(await screen.findByText(/Learning Hub/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Legal, Compliance & Documentation Hub/i })).toBeInTheDocument();

    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  });

  it('inspects phishing URLs safely in LinkDetector and displays defanged non-clickable output', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const postSpy = vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: {
        risk_level: 'high',
        risk_label: 'High Risk',
        risk_score: 85,
        confidence: 0.92,
        summary: 'Multiple phishing red flags were detected in this URL.',
        parsed: {
          defanged_url: 'hxxp://sbi-kyc-verify[.]secure-update[.]xyz/login',
          scheme: 'http',
          hostname: 'sbi-kyc-verify.secure-update.xyz',
          registered_domain: 'secure-update.xyz',
          tld: 'xyz',
          port: null,
          path: '/login',
          subdomain_count: 1,
          is_official_domain: false,
          impersonated_brand: 'State Bank of India (SBI)',
        },
        indicators: [
          {
            code: 'brand_impersonation',
            title: 'Possible Brand Impersonation',
            description: 'Mentions SBI outside its official domain.',
            severity: 'high',
          },
        ],
        recommended_actions: ['Do not open this link or enter OTP/PIN.'],
        verification_steps: ['Open the official YONO SBI app directly.'],
        virustotal: {
          status: 'checked',
          malicious: 3,
          suspicious: 1,
          harmless: 62,
          undetected: 4,
          reputation: -12,
          flagged_engines: ['Google Safe Browsing', 'Phishtank'],
          categories: ['phishing'],
          last_analysis_date: 1730000000,
          message: 'VirusTotal flagged this URL: 3 malicious, 1 suspicious out of 70 engines.',
        },
        ai_analysis: null,
        analysis_mode: 'static_virustotal',
        disclaimer: 'Educational awareness only.',
      },
    });

    const { container } = render(
      <QueryClientProvider client={qc}>
        <LanguageProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/dashboard/link-detector']}>
              <LinkDetector />
            </MemoryRouter>
          </AuthProvider>
        </LanguageProvider>
      </QueryClientProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Fake Bank KYC Link/i }));
    fireEvent.click(screen.getByRole('button', { name: /Inspect Link Safely/i }));

    expect(await screen.findByRole('heading', { name: /High Risk/i })).toBeInTheDocument();
    expect(screen.getByText('HIGH RISK')).toBeInTheDocument();
    expect(screen.getByText(/hxxp:\/\/sbi-kyc-verify\[\.\]secure-update\[\.\]xyz\/login/i)).toBeInTheDocument();
    expect(screen.getByText(/State Bank of India \(SBI\)/i)).toBeInTheDocument();
    expect(screen.getByText(/85 \/ 100/i)).toBeInTheDocument();
    expect(screen.getByText(/VirusTotal Threat Intelligence/i)).toBeInTheDocument();
    expect(screen.getByText(/Google Safe Browsing/i)).toBeInTheDocument();
    // Ensure the inspected phishing URL is never rendered as a clickable anchor tag.
    expect(container.querySelector('a[href*="secure-update.xyz"]')).toBeNull();

    postSpy.mockRestore();
  });
});
