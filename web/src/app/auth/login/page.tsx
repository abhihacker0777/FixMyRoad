'use client';

import { faLock, faShieldHalved, faUser } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CitizenShell } from '@/shells/CitizenShell';
import { useAuthStore, type PortalUser } from '@/stores/authStore';

function LoginContent() {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawPortal = searchParams.get('portal') || 'citizen';
  const isOfficial = rawPortal === 'official' || rawPortal === 'officer' || rawPortal === 'admin';
  const nextPath = searchParams.get('next');

  const setUser = useAuthStore((s) => s.setUser);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpPreview, setOtpPreview] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(searchParams.get('error'));
  const [busy, setBusy] = useState(false);

  const resolveDestination = (defaultPath: string) =>
    nextPath && nextPath.startsWith('/') && !/^\/[\\/]/.test(nextPath) ? nextPath : defaultPath;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; otpPreview?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? 'We could not send your login code. Please try again.');
      } else {
        setOtpSent(true);
        setOtpPreview(data.otpPreview ?? null);
      }
    } catch {
      setErrorMsg('Connection lost while sending your code. Check your internet and try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; user?: PortalUser };
      if (!res.ok || !data.ok || !data.user) {
        setErrorMsg(
          data.error ?? 'That code is wrong or expired. Please check it or request a new one.'
        );
        setBusy(false);
        return;
      }
      setUser(data.user);
      router.push(resolveDestination('/report'));
      router.refresh();
    } catch {
      setErrorMsg('We could not check your code. Please try again.');
      setBusy(false);
    }
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/staff/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; user?: PortalUser };
      if (!res.ok || !data.ok || !data.user) {
        setErrorMsg(data.error ?? 'Wrong username or password. Please try again.');
        setBusy(false);
        return;
      }
      setUser(data.user);
      const dest =
        data.user.role === 'ADMIN' || data.user.role === 'SUPER_ADMIN' ? '/admin' : '/authority';
      router.push(resolveDestination(dest));
      router.refresh();
    } catch {
      setErrorMsg('We could not sign you in. Please try again.');
      setBusy(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="card fmr-card shadow-sm mx-auto" style={{ maxWidth: 460 }}>
        <div className="card-header fmr-card-header py-3 d-flex align-items-center gap-2">
          <FontAwesomeIcon
            icon={isOfficial ? faShieldHalved : faUser}
            size="lg"
            style={{ color: '#F9C36A' }}
            aria-hidden="true"
          />
          <div>
            <h1 className="h5 fw-bold mb-0">
              {isOfficial ? t('login_official_title') : t('login_citizen_title')}
            </h1>
            <span className="small opacity-75">
              {isOfficial ? t('login_official_sub') : t('login_citizen_sub')}
            </span>
          </div>
        </div>

        <div className="card-body p-4">
          {errorMsg && (
            <div className="alert alert-danger small py-2" role="alert">
              {errorMsg}
            </div>
          )}

          {!isOfficial ? (
            !otpSent ? (
              <form onSubmit={handleSendOtp} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label fw-semibold" htmlFor="citizenEmail">
                    Your Email Address
                  </label>
                  <input
                    id="citizenEmail"
                    type="email"
                    autoComplete="email"
                    required
                    className="form-control"
                    placeholder="name@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <button type="submit" disabled={busy} className="btn fmr-btn-olive fw-semibold">
                  {busy ? 'Sending Code...' : 'Send 6-Digit Login Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="d-flex flex-column gap-3">
                <div className="small text-secondary">
                  We sent a code to <strong>{email}</strong>{' '}
                  <button
                    type="button"
                    className="btn btn-link btn-sm px-2"
                    onClick={() => setOtpSent(false)}
                  >
                    Use a different email
                  </button>
                </div>
                {otpPreview && (
                  <div className="alert alert-info py-2 small mb-0">
                    Your login code: <strong>{otpPreview}</strong>
                  </div>
                )}
                <div>
                  <label className="form-label fw-semibold" htmlFor="citizenOtp">
                    6-Digit Code
                  </label>
                  <input
                    id="citizenOtp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    className="form-control"
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
                <button type="submit" disabled={busy} className="btn fmr-btn-olive fw-semibold">
                  {busy ? 'Checking Code...' : 'Confirm & Sign In'}
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handleStaffLogin} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label fw-semibold" htmlFor="staffUsername">
                  Staff Username
                </label>
                <input
                  id="staffUsername"
                  type="text"
                  autoComplete="username"
                  required
                  className="form-control"
                  placeholder="officer1 / admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label fw-semibold" htmlFor="staffPassword">
                  Password
                </label>
                <input
                  id="staffPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button type="submit" disabled={busy} className="btn fmr-btn-olive fw-semibold">
                <FontAwesomeIcon icon={faLock} className="me-2" aria-hidden="true" />
                {busy ? 'Signing In...' : 'Sign In as Staff'}
              </button>
            </form>
          )}

          <hr className="my-3" />
          <div className="d-flex justify-content-between align-items-center small">
            <Link href="/">Back to Home</Link>
            {isOfficial ? (
              <Link href="/auth/login?portal=citizen" className="text-secondary">
                Citizen Sign In →
              </Link>
            ) : (
              <Link href="/auth/login?portal=official" className="text-secondary">
                Staff Sign In →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <CitizenShell>
      <Suspense
        fallback={<div className="container py-5 text-center small">Loading sign-in page...</div>}
      >
        <LoginContent />
      </Suspense>
    </CitizenShell>
  );
}
