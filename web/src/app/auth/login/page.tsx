'use client';

import Link from 'next/link';
import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

type PortalRole = 'citizen' | 'officer' | 'admin';

export default function LoginPage() {
  const [portal, setPortal] = useState<PortalRole>('citizen');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  async function sendMagicLink(event: React.FormEvent) {
    event.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setMessage('Supabase Auth is not configured yet.');
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
    });
    setMessage(error ? error.message : 'Check your email for a sign-in link.');
  }

  return (
    <main className="container py-5">
      <nav aria-label="breadcrumb" className="mb-3 small">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link href="/">Home</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Single Sign-On (SSO)
          </li>
        </ol>
      </nav>
      <div className="card border-0 shadow-sm mx-auto" style={{ maxWidth: 500 }}>
        <div className="card-header bg-navy text-white py-3">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-shield-lock-fill text-warning fs-4" aria-hidden="true" />
            <div>
              <h1 className="h5 fw-bold mb-0">FixMyRoad Single Sign-On (SSO)</h1>
              <span className="small opacity-75">Supabase Auth • Role-Based Access Control</span>
            </div>
          </div>
        </div>
        <div className="card-body p-4">
          <div className="btn-group w-100 mb-4" role="group" aria-label="Select portal">
            <button
              type="button"
              className={`btn btn-sm ${portal === 'citizen' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setPortal('citizen')}
            >
              Citizen
            </button>
            <button
              type="button"
              className={`btn btn-sm ${portal === 'officer' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setPortal('officer')}
            >
              Field Officer
            </button>
            <button
              type="button"
              className={`btn btn-sm ${portal === 'admin' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setPortal('admin')}
            >
              Command HQ
            </button>
          </div>
          <form onSubmit={sendMagicLink}>
            <div className="mb-3">
              <label className="form-label fw-semibold" htmlFor="email">
                Official / Citizen Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={portal === 'citizen' ? 'citizen@example.com' : 'officer@gov.in'}
              />
            </div>
            <button type="submit" className="btn btn-gov-green w-100 fw-semibold">
              Send Secure Magic Link
            </button>
          </form>
          {message && <p className="small text-secondary mt-3 mb-0">{message}</p>}
          <hr />
          <div className="d-flex justify-content-between small">
            <Link href="/">Back to Portal</Link>
            <span className="text-secondary">GIGW Session Security</span>
          </div>
        </div>
      </div>
    </main>
  );
}
