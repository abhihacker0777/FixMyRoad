'use client';

import {
  faBell,
  faCheckCircle,
  faClock,
  faEnvelope,
  faFloppyDisk,
  faKey,
  faShieldHalved
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';

interface LoginLog {
  id: string;
  createdAt: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  success: boolean;
  role: string;
}

export const PortalSettings: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [emailNotifications, setEmailNotifications] = useState(Boolean(user?.emailNotifications));
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [historyLogs, setHistoryLogs] = useState<LoginLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me/login-history')
      .then((res) => res.json())
      .then((data) => setHistoryLogs(data.data || []))
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim(),
          emailNotifications,
          ...(newPassword.trim() ? { newPassword: newPassword.trim() } : {})
        })
      });
      const json = (await res.json()) as { user?: typeof user; error?: string };
      if (!res.ok) {
        throw new Error(json.error || "We couldn't save your settings. Try again.");
      }
      if (json.user) {
        setUser(json.user);
      }
      setNewPassword('');
      setMessage({ type: 'success', text: 'We saved your settings.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : "We couldn't save your settings. Try again."
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-4">
      <div
        className="rounded-3 p-4 mb-4 text-white"
        style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
      >
        <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
          Your Account
        </div>
        <h1 className="h3 fw-bold mb-1">Your Profile &amp; Alert Settings</h1>
        <p className="small mb-0 text-light">
          Update your name, email, and password. Choose which email alerts you want and check recent
          sign-ins.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <form onSubmit={save} className="card fmr-card shadow-sm">
            <div className="card-header fmr-card-header fw-semibold small">
              <FontAwesomeIcon
                icon={faShieldHalved}
                className="me-2"
                style={{ color: '#F9C36A' }}
                aria-hidden="true"
              />
              Your Account Details ({user?.role ?? 'STAFF'})
            </div>
            <div className="card-body d-flex flex-column gap-3">
              {message && (
                <div
                  className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'} py-2 small mb-0`}
                >
                  <FontAwesomeIcon icon={faCheckCircle} className="me-1" aria-hidden="true" />
                  {message.text}
                </div>
              )}

              <div>
                <label
                  htmlFor="portalSettingsName"
                  className="form-label small fw-bold text-uppercase"
                >
                  Full Name
                </label>
                <input
                  id="portalSettingsName"
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label
                  htmlFor="portalSettingsEmail"
                  className="form-label small fw-bold text-uppercase"
                >
                  <FontAwesomeIcon icon={faEnvelope} className="me-1" aria-hidden="true" />
                  Email for Road Alerts
                </label>
                <input
                  id="portalSettingsEmail"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer@agency.gov.in"
                />
                <div className="form-text small">
                  We send new repair jobs, missed-deadline alerts, and status changes to this email.
                </div>
              </div>

              <div className="form-check form-switch p-3 rounded border bg-light d-flex justify-content-between align-items-center">
                <label className="form-check-label small fw-semibold" htmlFor="emailNotifSwitch">
                  <FontAwesomeIcon
                    icon={faBell}
                    className="me-2"
                    style={{ color: 'var(--fmr-amber-text)' }}
                    aria-hidden="true"
                  />
                  Email me new jobs and missed-deadline alerts
                </label>
                <input
                  id="emailNotifSwitch"
                  type="checkbox"
                  className="form-check-input ms-2"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                />
              </div>

              <div>
                <label
                  htmlFor="portalSettingsPassword"
                  className="form-label small fw-bold text-uppercase"
                >
                  <FontAwesomeIcon icon={faKey} className="me-1" aria-hidden="true" />
                  Change Password (Optional)
                </label>
                <input
                  id="portalSettingsPassword"
                  type="password"
                  className="form-control"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep your current password"
                />
              </div>

              <div>
                <button type="submit" disabled={saving} className="btn fmr-btn-olive fw-semibold">
                  <FontAwesomeIcon icon={faFloppyDisk} className="me-2" aria-hidden="true" />
                  {saving ? 'Saving your changes...' : 'Save My Settings'}
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="col-lg-4">
          <div className="card fmr-card shadow-sm h-100">
            <div className="card-header fmr-card-header fw-semibold small">
              <FontAwesomeIcon
                icon={faClock}
                className="me-2"
                style={{ color: '#F9C36A' }}
                aria-hidden="true"
              />
              Recent Sign-Ins
            </div>
            <div className="card-body p-0">
              {loadingHistory ? (
                <p className="p-3 small text-secondary mb-0">Loading recent sign-ins...</p>
              ) : historyLogs.length === 0 ? (
                <p className="p-3 small text-secondary mb-0">No sign-ins yet.</p>
              ) : (
                <ul className="list-group list-group-flush small">
                  {historyLogs.map((log) => (
                    <li
                      key={log.id}
                      className="list-group-item d-flex justify-content-between align-items-start"
                    >
                      <div>
                        <div className="fw-semibold">{log.role}</div>
                        <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                          {new Date(log.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <span className={`badge ${log.success ? 'fmr-badge-olive' : 'bg-danger'}`}>
                        {log.success ? 'Signed in' : 'Failed'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
