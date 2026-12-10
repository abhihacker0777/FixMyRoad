'use client';

import {
  faCheckCircle,
  faClock,
  faEnvelope,
  faKey,
  faPen,
  faRotate,
  faShieldHalved,
  faUserCheck,
  faUserPlus,
  faUserXmark
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useEffect, useState } from 'react';
import { CustomSelect } from '@/components/CustomSelect';

interface StaffUser {
  id: string;
  username: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  role: 'ADMIN' | 'OFFICER' | 'SUPER_ADMIN';
  isActive: boolean;
  emailNotifications: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
}

interface LoginHistoryItem {
  id: string;
  createdAt: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  success: boolean;
}

interface PasswordResetItem {
  id: string;
  createdAt: string;
  resetBy?: string | null;
}

export const SuperAdminPanel: React.FC = () => {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [form, setForm] = useState({
    username: '',
    password: '',
    name: '',
    phone: '',
    email: '',
    role: 'ADMIN' as 'ADMIN' | 'OFFICER' | 'SUPER_ADMIN'
  });

  const [emailModalUser, setEmailModalUser] = useState<StaffUser | null>(null);
  const [editEmailValue, setEditEmailValue] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);

  const [resetModalUser, setResetModalUser] = useState<StaffUser | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [historyModalUser, setHistoryModalUser] = useState<StaffUser | null>(null);
  const [loginLogs, setLoginLogs] = useState<LoginHistoryItem[]>([]);
  const [resetLogs, setResetLogs] = useState<PasswordResetItem[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const load = () => {
    setLoading(true);
    fetch('/api/auth/admin/users')
      .then((res) => res.json())
      .then((res: { data?: StaffUser[]; error?: string }) => {
        if (res.data) setUsers(res.data);
        else if (res.error) setMessage({ type: 'error', text: res.error });
      })
      .catch(() =>
        setMessage({
          type: 'error',
          text: 'Could not load the staff list. Refresh the page to try again.'
        })
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetch('/api/auth/admin/users')
      .then((res) => res.json())
      .then((res: { data?: StaffUser[]; error?: string }) => {
        if (res.data) setUsers(res.data);
        else if (res.error) setMessage({ type: 'error', text: res.error });
      })
      .catch(() =>
        setMessage({
          type: 'error',
          text: 'Could not load the staff list. Refresh the page to try again.'
        })
      )
      .finally(() => setLoading(false));
  }, []);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const res = await fetch('/api/auth/admin/users', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...form,
        phone: form.phone.trim() || undefined,
        email: form.email.trim() || undefined
      })
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMessage({
        type: 'error',
        text: json.error || 'Could not create this staff account. Check the details and try again.'
      });
      return;
    }
    setForm({ username: '', password: '', name: '', phone: '', email: '', role: 'ADMIN' });
    setMessage({ type: 'success', text: 'New staff account added.' });
    load();
  };

  const handleToggleActive = async (user: StaffUser) => {
    const res = await fetch(`/api/auth/admin/users/${user.id}/status`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ isActive: !user.isActive })
    });
    if (res.ok) {
      setMessage({
        type: 'success',
        text: `You ${!user.isActive ? 'turned on' : 'turned off'} the account for ${user.username}.`
      });
      load();
    }
  };

  const saveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailModalUser) return;
    setSavingEmail(true);
    const res = await fetch(`/api/auth/admin/users/${emailModalUser.id}/email`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: editEmailValue.trim() })
    });
    setSavingEmail(false);
    if (res.ok) {
      setEmailModalUser(null);
      setMessage({ type: 'success', text: 'Email saved.' });
      load();
    }
  };

  const submitResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModalUser) return;
    setSavingPassword(true);
    const res = await fetch(`/api/auth/admin/users/${resetModalUser.id}/reset-password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ newPassword })
    });
    setSavingPassword(false);
    if (res.ok) {
      setResetModalUser(null);
      setNewPassword('');
      setMessage({ type: 'success', text: 'New password saved.' });
    }
  };

  const openHistoryModal = async (user: StaffUser) => {
    setHistoryModalUser(user);
    setLoadingLogs(true);
    const res = await fetch(`/api/auth/admin/users/${user.id}/history`);
    const json = (await res.json()) as {
      loginHistory?: LoginHistoryItem[];
      passwordResets?: PasswordResetItem[];
    };
    setLoginLogs(json.loginHistory ?? []);
    setResetLogs(json.passwordResets ?? []);
    setLoadingLogs(false);
  };

  return (
    <div className="container py-4">
      <div
        className="rounded-3 p-4 mb-4 text-white"
        style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
      >
        <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
          <FontAwesomeIcon icon={faShieldHalved} className="me-2" aria-hidden="true" />
          Staff Access &amp; Accounts
        </div>
        <h1 className="h3 fw-bold mb-1">Manage Staff Accounts</h1>
        <p className="small mb-0 text-light">
          Add staff accounts, turn access on or off, reset passwords, and check recent logins.
        </p>
      </div>

      {message && (
        <div
          className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'} py-2 small`}
        >
          {message.text}
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-4">
          <form onSubmit={createUser} className="card fmr-card shadow-sm">
            <div className="card-header fmr-card-header fw-semibold small">
              <FontAwesomeIcon
                icon={faUserPlus}
                className="me-2"
                style={{ color: '#F9C36A' }}
                aria-hidden="true"
              />
              Add a Staff Member
            </div>
            <div className="card-body d-flex flex-column gap-2">
              <input
                required
                aria-label="Username"
                className="form-control form-control-sm"
                placeholder="Username (for example, officer2)"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
              <input
                required
                aria-label="Password"
                type="password"
                className="form-control form-control-sm"
                placeholder="Password (at least 6 characters)"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <input
                required
                aria-label="Full Name"
                className="form-control form-control-sm"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                type="email"
                aria-label="Work email (optional)"
                className="form-control form-control-sm"
                placeholder="Work email (optional)"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <CustomSelect
                size="sm"
                ariaLabel="Staff Role"
                value={form.role}
                onChange={(val) =>
                  setForm({ ...form, role: val as 'ADMIN' | 'OFFICER' | 'SUPER_ADMIN' })
                }
                options={[
                  { value: 'OFFICER', label: 'Field Officer' },
                  { value: 'ADMIN', label: 'Admin (Oversees Teams)' },
                  { value: 'SUPER_ADMIN', label: 'Super Admin (Manages Staff)' }
                ]}
              />
              <button type="submit" className="btn btn-sm fmr-btn-olive fw-semibold mt-1">
                Add Staff Account
              </button>
            </div>
          </form>
        </div>

        <div className="col-lg-8">
          <div className="card fmr-card shadow-sm">
            <div className="card-header fmr-card-header d-flex justify-content-between align-items-center small fw-semibold">
              <span>Staff Accounts ({users.length})</span>
              <button
                type="button"
                aria-label="Refresh staff list"
                onClick={load}
                className="btn btn-sm btn-outline-light"
              >
                <FontAwesomeIcon icon={faRotate} spin={loading} aria-hidden="true" />
              </button>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="fmr-table-head">
                  <tr>
                    <th scope="col">Username</th>
                    <th scope="col">Role</th>
                    <th scope="col">Email</th>
                    <th scope="col">Status</th>
                    <th scope="col">Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="fw-bold">{u.username}</div>
                        <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                          {u.name}
                        </div>
                      </td>
                      <td>
                        <span className="badge fmr-badge-steel">{u.role}</span>
                      </td>
                      <td>{u.email || <span className="text-secondary">—</span>}</td>
                      <td>
                        <span className={`badge ${u.isActive ? 'fmr-badge-olive' : 'bg-danger'}`}>
                          {u.isActive ? 'Active' : 'Turned Off'}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => void handleToggleActive(u)}
                            title={u.isActive ? 'Turn off account' : 'Turn on account'}
                            aria-label={
                              u.isActive
                                ? `Turn off account for ${u.username}`
                                : `Turn on account for ${u.username}`
                            }
                          >
                            <FontAwesomeIcon
                              icon={u.isActive ? faUserXmark : faUserCheck}
                              aria-hidden="true"
                            />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => {
                              setEmailModalUser(u);
                              setEditEmailValue(u.email || '');
                            }}
                            title="Change email"
                            aria-label={`Change email for ${u.username}`}
                          >
                            <FontAwesomeIcon icon={faPen} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => setResetModalUser(u)}
                            title="Change password"
                            aria-label={`Change password for ${u.username}`}
                          >
                            <FontAwesomeIcon icon={faKey} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => void openHistoryModal(u)}
                            title="View login history"
                            aria-label={`View login history for ${u.username}`}
                          >
                            <FontAwesomeIcon icon={faClock} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Email Modal */}
      {emailModalUser && (
        <div
          className="modal show d-block bg-dark bg-opacity-50"
          role="dialog"
          aria-modal="true"
          aria-label={`Change Email for ${emailModalUser.username}`}
          tabIndex={-1}
        >
          <div className="modal-dialog">
            <form className="modal-content" onSubmit={saveEmail}>
              <div className="modal-header fmr-card-header">
                <h5 className="modal-title fw-bold">
                  <FontAwesomeIcon icon={faEnvelope} className="me-2" aria-hidden="true" />
                  Change Email for {emailModalUser.username}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Close"
                  onClick={() => setEmailModalUser(null)}
                />
              </div>
              <div className="modal-body">
                <input
                  type="email"
                  aria-label="Work email address"
                  className="form-control"
                  value={editEmailValue}
                  onChange={(e) => setEditEmailValue(e.target.value)}
                  placeholder="staff@agency.gov.in"
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setEmailModalUser(null)}
                >
                  Keep Current Email
                </button>
                <button type="submit" disabled={savingEmail} className="btn btn-sm fmr-btn-olive">
                  {savingEmail ? 'Saving...' : 'Save Email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetModalUser && (
        <div
          className="modal show d-block bg-dark bg-opacity-50"
          role="dialog"
          aria-modal="true"
          aria-label={`Set New Password for ${resetModalUser.username}`}
          tabIndex={-1}
        >
          <div className="modal-dialog">
            <form className="modal-content" onSubmit={submitResetPassword}>
              <div className="modal-header fmr-card-header">
                <h5 className="modal-title fw-bold">
                  Set New Password for {resetModalUser.username}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Close"
                  onClick={() => setResetModalUser(null)}
                />
              </div>
              <div className="modal-body">
                <input
                  type="password"
                  aria-label="New password"
                  required
                  minLength={6}
                  className="form-control"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter a new password (at least 6 characters)"
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setResetModalUser(null)}
                >
                  Keep Current Password
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="btn btn-sm fmr-btn-olive"
                >
                  {savingPassword ? 'Saving...' : 'Save New Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyModalUser && (
        <div
          className="modal show d-block bg-dark bg-opacity-50"
          role="dialog"
          aria-modal="true"
          aria-label={`Login History for ${historyModalUser.username}`}
          tabIndex={-1}
        >
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header fmr-card-header">
                <h5 className="modal-title fw-bold">
                  Login History for {historyModalUser.username}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Close"
                  onClick={() => setHistoryModalUser(null)}
                />
              </div>
              <div className="modal-body small">
                {loadingLogs ? (
                  <p className="text-secondary">Loading login history...</p>
                ) : (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <h6 className="fw-bold">Recent Sign-Ins</h6>
                      {loginLogs.length === 0 ? (
                        <p className="text-secondary">This person has not signed in yet.</p>
                      ) : (
                        <ul className="list-group list-group-flush">
                          {loginLogs.map((l) => (
                            <li
                              key={l.id}
                              className="list-group-item px-0 d-flex justify-content-between"
                            >
                              <span>{new Date(l.createdAt).toLocaleString()}</span>
                              <span
                                className={`badge ${l.success ? 'fmr-badge-olive' : 'bg-danger'}`}
                              >
                                {l.success ? 'Signed in' : 'Failed'}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="col-md-6">
                      <h6 className="fw-bold">Password Changes</h6>
                      {resetLogs.length === 0 ? (
                        <p className="text-secondary">No password changes yet.</p>
                      ) : (
                        <ul className="list-group list-group-flush">
                          {resetLogs.map((r) => (
                            <li key={r.id} className="list-group-item px-0">
                              <FontAwesomeIcon
                                icon={faCheckCircle}
                                className="me-1 text-success"
                                aria-hidden="true"
                              />
                              {new Date(r.createdAt).toLocaleString()} — changed by{' '}
                              {r.resetBy ?? 'the system'}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
