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
        throw new Error(json.error || 'Could not save settings.');
      }
      if (json.user) {
        setUser(json.user);
      }
      setNewPassword('');
      setMessage({ type: 'success', text: 'Settings updated successfully.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save settings.'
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
          Portal Preferences
        </div>
        <h1 className="h3 fw-bold mb-1">Official Account &amp; Notification Settings</h1>
        <p className="small mb-0 text-light">
          Configure your profile, notification email address, alert preferences, and view your
          verified access history.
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
              />
              Account Configuration ({user?.role ?? 'STAFF'})
            </div>
            <div className="card-body d-flex flex-column gap-3">
              {message && (
                <div
                  className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'} py-2 small mb-0`}
                >
                  <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
                  {message.text}
                </div>
              )}

              <div>
                <label className="form-label small fw-bold text-uppercase">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Officer / Admin Name"
                />
              </div>

              <div>
                <label className="form-label small fw-bold text-uppercase">
                  <FontAwesomeIcon icon={faEnvelope} className="me-1" />
                  Official Email for Notifications
                </label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer@agency.gov.in"
                />
                <div className="form-text small">
                  Ticket dispatches, escalation breaches, and status updates are sent to this email.
                </div>
              </div>

              <div className="form-check form-switch p-3 rounded border bg-light d-flex justify-content-between align-items-center">
                <label className="form-check-label small fw-semibold" htmlFor="emailNotifSwitch">
                  <FontAwesomeIcon icon={faBell} className="me-2" style={{ color: '#D99B4E' }} />
                  Enable SLA Breach &amp; Dispatch Email Alerts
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
                <label className="form-label small fw-bold text-uppercase">
                  <FontAwesomeIcon icon={faKey} className="me-1" />
                  Change Password (Optional)
                </label>
                <input
                  type="password"
                  className="form-control"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep existing password"
                />
              </div>

              <div>
                <button type="submit" disabled={saving} className="btn fmr-btn-olive fw-semibold">
                  <FontAwesomeIcon icon={faFloppyDisk} className="me-2" />
                  {saving ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="col-lg-4">
          <div className="card fmr-card shadow-sm h-100">
            <div className="card-header fmr-card-header fw-semibold small">
              <FontAwesomeIcon icon={faClock} className="me-2" style={{ color: '#F9C36A' }} />
              Recent Login History
            </div>
            <div className="card-body p-0">
              {loadingHistory ? (
                <p className="p-3 small text-secondary mb-0">Loading access logs...</p>
              ) : historyLogs.length === 0 ? (
                <p className="p-3 small text-secondary mb-0">No login history recorded yet.</p>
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
                        {log.success ? 'OK' : 'FAIL'}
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
