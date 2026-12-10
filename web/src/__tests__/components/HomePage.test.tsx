import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/page';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() })
}));

import en from '@/locales/en.json';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (k: string) => (en as Record<string, string>)[k] ?? k,
    i18n: { language: 'en', changeLanguage: vi.fn() }
  })
}));

describe('HomePage', () => {
  it('renders the hero and SLA matrix', () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <HomePage />
      </QueryClientProvider>
    );
    expect(screen.getByText(/Report a broken road/i)).toBeInTheDocument();
    expect(screen.getByText(/Citizen Charter Repair Deadlines/i)).toBeInTheDocument();
  });
});
