import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '../contexts/LanguageContext';
import { AuthProvider } from '../features/auth/AuthContext';
import { SeniorDashboard } from '../pages/senior/SeniorDashboard';
import { SeniorSituation } from '../pages/senior/SeniorSituation';

function renderWithProviders(ui: React.ReactNode, initialPath = '/senior') {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <LanguageProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[initialPath]}>
            <Routes>
              <Route path="/senior" element={<SeniorDashboard />} />
              <Route path="/senior/situation/:id" element={<SeniorSituation />} />
              <Route path="/senior/emergency" element={<div>Senior Emergency View</div>} />
            </Routes>
            {ui}
          </MemoryRouter>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

describe('Senior Citizen Protection Mode', () => {
  it('renders all 8 common fraud situation cards with large accessible controls', () => {
    renderWithProviders(null);
    expect(screen.getByText(/Someone is asking me for an OTP/i)).toBeInTheDocument();
    expect(screen.getByText(/Someone asks me to scan a QR code/i)).toBeInTheDocument();
    expect(screen.getByText(/Someone says my bank account will be blocked/i)).toBeInTheDocument();
    expect(screen.getByText(/Someone asks me to install an app/i)).toBeInTheDocument();
    expect(screen.getByText(/Someone says I received extra money by mistake/i)).toBeInTheDocument();
    expect(screen.getByText(/Someone on video call claims to be Police/i)).toBeInTheDocument();
    expect(screen.getByText(/I accidentally clicked a suspicious link/i)).toBeInTheDocument();
    expect(screen.getByText(/I have already transferred money to a scammer/i)).toBeInTheDocument();
  });

  it('opens a situation and shows step-by-step instructions + voice fallback gracefully', () => {
    renderWithProviders(null);
    fireEvent.click(screen.getByText(/Someone is asking me for an OTP/i));
    expect(screen.getByText(/Stop talking and hang up the phone immediately/i)).toBeInTheDocument();
    const listenBtn = screen.getByRole('button', { name: /Listen to Instructions/i });
    fireEvent.click(listenBtn);
    expect(screen.getByText(/Audio voice for this language is not installed/i)).toBeInTheDocument();
  });
});
