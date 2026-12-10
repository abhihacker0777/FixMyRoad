'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { Suspense, useState } from 'react';
import { CitizenShell } from '@/shells/CitizenShell';
import { useAuthStore, type PortalUser } from '@/stores/authStore';

type PortalRole = 'citizen' | 'officer' | 'admin';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPortal = (searchParams.get('portal') as PortalRole) || 'citizen';
  const nextPath = searchParams.get('next');

  const setUser = useAuthStore((s) => s.setUser);
  const [portal, setPortal] = useState<PortalRole>(initialPortal);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpPreview, setOtpPreview] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(searchParams.get('error'));
  const [busy, setBusy] = useState(false);

  const resolveDestination = (defaultPath: string) =>
    nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : defaultPath;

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
        setErrorMsg(data.error ?? 'Could not send OTP.');
      } else {
        setOtpSent(true);
        setOtpPreview(data.otpPreview ?? null);
      }
    } catch {
      setErrorMsg('Network error sending OTP.');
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
        setErrorMsg(data.error ?? 'Invalid or expired OTP.');
        setBusy(false);
        return;
      }
      setUser(data.user);
      router.push(resolveDestination('/report'));
      router.refresh();
    } catch {
      setErrorMsg('Verification failed.');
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
        setErrorMsg(data.error ?? 'Invalid username or password.');
        setBusy(false);
        return;
      }
      setUser(data.user);
      const dest =
        data.user.role === 'ADMIN' || data.user.role === 'SUPER_ADMIN' ? '/admin' : '/authority';
      router.push(resolveDestination(dest));
      router.refresh();
    } catch {
      setErrorMsg('Login failed.');
      setBusy(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="card fmr-card shadow-sm mx-auto" style={{ maxWidth: 480 }}>
        <div className="card-header fmr-card-header py-3 d-flex align-items-center gap-2">
          <FontAwesomeIcon
            icon={faShieldHalved}
            size="lg"
            style={{ color: '#F9C36A' }}
            aria-hidden="true"
          />
          <div>
            <h1 className="h5 fw-bold mb-0">FixMyRoad Portal Sign-In</h1>
            <span className="small opacity-75">Citizen Gmail OTP &amp; Official Staff Access</span>
          </div>
        </div>
        <div className="card-body p-4">
          <div className="btn-group w-100 mb-4" role="group" aria-label="Select portal">
            {(['citizen', 'officer', 'admin'] as const).map((role) => (
              <button
                key={role}
                type="button"
                className={`btn btn-sm ${portal === role ? 'fmr-btn-olive fw-semibold' : 'btn-outline-secondary'}`}
                onClick={() => {
                  setPortal(role);
                  setErrorMsg(null);
                }}
              >
                {role === 'citizen' ? 'Citizen' : role === 'officer' ? 'Field Officer' : 'Admin'}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="alert alert-danger py-2 small" role="alert">
              {errorMsg}
            </div>
          )}

          {portal === 'citizen' ? (
            !otpSent ? (
              <form onSubmit={handleSendOtp}>
                <div className="mb-3">
                  <label className="form-label fw-semibold" htmlFor="citizenEmail">
                    Gmail / Email Address
                  </label>
                  <input
                    id="citizenEmail"
                    type="email"
                    required
                    className="form-control shadow-none"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="btn fmr-btn-olive w-100 fw-semibold"
                >
                  Send 6-Digit OTP
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <div className="small text-secondary mb-2">
                  Sent to <strong>{email}</strong>{' '}
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 ms-1"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp('');
                    }}
                  >
                    Change
                  </button>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold" htmlFor="otpInput">
                    Enter 6-Digit OTP
                  </label>
                  <input
                    id="otpInput"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    className="form-control text-center fs-5 fw-bold shadow-none"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                  />
                </div>
                {otpPreview && (
                  <div className="alert alert-info py-2 small">
                    Verification OTP: <strong>{otpPreview}</strong>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="btn fmr-btn-olive w-100 fw-semibold"
                >
                  Verify &amp; Sign In
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handleStaffLogin}>
              <div className="mb-3">
                <label className="form-label fw-semibold" htmlFor="staffUsername">
                  Official Username
                </label>
                <input
                  id="staffUsername"
                  type="text"
                  required
                  className="form-control shadow-none"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={portal === 'officer' ? 'officer1' : 'admin'}
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold" htmlFor="staffPassword">
                  Password
                </label>
                <input
                  id="staffPassword"
                  type="password"
                  required
                  className="form-control shadow-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button type="submit" disabled={busy} className="btn fmr-btn-olive w-100 fw-semibold">
                <FontAwesomeIcon icon={faLock} className="me-2" aria-hidden="true" />
                Sign In
              </button>
            </form>
          )}

          <hr />
          <div className="d-flex justify-content-between small">
            <Link href="/">Back to Portal</Link>
            <span style={{ color: '#5C636E' }}>Verified Session Security</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <CitizenShell>
      <Suspense fallback={<div className="container py-5">Loading…</div>}>
        <LoginContent />
      </Suspense>
    </CitizenShell>
  );
}
