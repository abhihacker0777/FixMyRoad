import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginPage from '@/app/auth/login/page';

const mockPush = vi.fn();
const mockRefresh = vi.fn();
let mockPortal = 'citizen';
let mockNext = '//evil.com';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
  usePathname: () => '/auth/login',
  useSearchParams: () => ({
    get: (key: string) => {
      if (key === 'portal') return mockPortal;
      if (key === 'next') return mockNext;
      return null;
    }
  })
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (k: string) => k,
    i18n: { language: 'en', changeLanguage: vi.fn() }
  })
}));

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPortal = 'citizen';
    mockNext = '//evil.com';
  });

  it('renders citizen OTP sign-in and prevents open-redirect on verify', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true, otpPreview: '654321' }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            user: {
              id: 'u1',
              email: 'test@gmail.com',
              username: null,
              name: 'Test',
              role: 'CITIZEN'
            }
          }),
          { status: 200 }
        )
      );

    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/Your Email Address/i), {
      target: { value: 'test@gmail.com' }
    });
    fireEvent.click(screen.getByRole('button', { name: /Send 6-Digit Login Code/i }));

    await waitFor(() => expect(screen.getByLabelText(/6-Digit Code/i)).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/6-Digit Code/i), { target: { value: '654321' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Sign In/i }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/report'));
    fetchSpy.mockRestore();
  });

  it('renders staff username/password sign-in when portal=official', () => {
    mockPortal = 'official';
    render(<LoginPage />);
    expect(screen.getByLabelText(/Staff Username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In as Staff/i })).toBeInTheDocument();
  });
});
