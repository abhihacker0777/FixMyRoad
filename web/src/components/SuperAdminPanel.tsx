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
      .catch(() => setMessage({ type: 'error', text: 'Unable to load staff users.' }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetch('/api/auth/admin/users')
      .then((res) => res.json())
      .then((res: { data?: StaffUser[]; error?: string }) => {
        if (res.data) setUsers(res.data);
        else if (res.error) setMessage({ type: 'error', text: res.error });
      })
      .catch(() => setMessage({ type: 'error', text: 'Unable to load staff users.' }))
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
      setMessage({ type: 'error', text: json.error || 'Unable to create staff user.' });
      return;
    }
    setForm({ username: '', password: '', name: '', phone: '', email: '', role: 'ADMIN' });
    setMessage({ type: 'success', text: 'Staff user created successfully.' });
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
        text: `Account for ${user.username} is now ${!user.isActive ? 'Active' : 'Inactive'}.`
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
      setMessage({ type: 'success', text: 'Email updated successfully.' });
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
      setMessage({ type: 'success', text: 'Password reset successfully.' });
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
          <FontAwesomeIcon icon={faShieldHalved} className="me-2" />
          Super Admin Governance Console
        </div>
        <h1 className="h3 fw-bold mb-1">Staff Account &amp; Role Administration</h1>
        <p className="small mb-0 text-light">
          Create Officer/Admin accounts, toggle access, reset credentials, and inspect login audit
          trails.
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
              <FontAwesomeIcon icon={faUserPlus} className="me-2" style={{ color: '#F9C36A' }} />
              Create Staff Account
            </div>
            <div className="card-body d-flex flex-column gap-2">
              <input
                required
                className="form-control form-control-sm"
                placeholder="Username (e.g. officer2)"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
              <input
                required
                type="password"
                className="form-control form-control-sm"
                placeholder="Password (min 6 chars)"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <input
                required
                className="form-control form-control-sm"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                type="email"
                className="form-control form-control-sm"
                placeholder="Official Email (optional)"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <select
                className="form-select form-select-sm"
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as 'ADMIN' | 'OFFICER' | 'SUPER_ADMIN' })
                }
              >
                <option value="OFFICER">OFFICER (Field Portal)</option>
                <option value="ADMIN">ADMIN (State Command)</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
              <button type="submit" className="btn btn-sm fmr-btn-olive fw-semibold mt-1">
                Create Staff User
              </button>
            </div>
          </form>
        </div>

        <div className="col-lg-8">
          <div className="card fmr-card shadow-sm">
            <div className="card-header fmr-card-header d-flex justify-content-between align-items-center small fw-semibold">
              <span>Registered Staff Accounts ({users.length})</span>
              <button type="button" onClick={load} className="btn btn-sm btn-outline-light">
                <FontAwesomeIcon icon={faRotate} spin={loading} />
              </button>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="fmr-table-head">
                  <tr>
                    <th>Username</th>
                    <th>Role</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Actions</th>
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
                          {u.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => void handleToggleActive(u)}
                            title={u.isActive ? 'Disable' : 'Enable'}
                          >
                            <FontAwesomeIcon icon={u.isActive ? faUserXmark : faUserCheck} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => {
                              setEmailModalUser(u);
                              setEditEmailValue(u.email || '');
                            }}
                            title="Edit Email"
                          >
                            <FontAwesomeIcon icon={faPen} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => setResetModalUser(u)}
                            title="Reset Password"
                          >
                            <FontAwesomeIcon icon={faKey} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => void openHistoryModal(u)}
                            title="Login History"
                          >
                            <FontAwesomeIcon icon={faClock} />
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
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1}>
          <div className="modal-dialog">
            <form className="modal-content" onSubmit={saveEmail}>
              <div className="modal-header fmr-card-header">
                <h5 className="modal-title fw-bold">
                  <FontAwesomeIcon icon={faEnvelope} className="me-2" />
                  Update Email ({emailModalUser.username})
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setEmailModalUser(null)}
                />
              </div>
              <div className="modal-body">
                <input
                  type="email"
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
                  Cancel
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
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1}>
          <div className="modal-dialog">
            <form className="modal-content" onSubmit={submitResetPassword}>
              <div className="modal-header fmr-card-header">
                <h5 className="modal-title fw-bold">Reset Password ({resetModalUser.username})</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setResetModalUser(null)}
                />
              </div>
              <div className="modal-body">
                <input
                  type="password"
                  required
                  minLength={6}
                  className="form-control"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 6 chars)"
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setResetModalUser(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="btn btn-sm fmr-btn-olive"
                >
                  {savingPassword ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyModalUser && (
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header fmr-card-header">
                <h5 className="modal-title fw-bold">
                  Security &amp; Login History: {historyModalUser.username}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setHistoryModalUser(null)}
                />
              </div>
              <div className="modal-body small">
                {loadingLogs ? (
                  <p className="text-secondary">Loading history...</p>
                ) : (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <h6 className="fw-bold">Recent Logins</h6>
                      {loginLogs.length === 0 ? (
                        <p className="text-secondary">No login records.</p>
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
                                {l.success ? 'Success' : 'Failed'}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="col-md-6">
                      <h6 className="fw-bold">Password Resets</h6>
                      {resetLogs.length === 0 ? (
                        <p className="text-secondary">No password resets.</p>
                      ) : (
                        <ul className="list-group list-group-flush">
                          {resetLogs.map((r) => (
                            <li key={r.id} className="list-group-item px-0">
                              <FontAwesomeIcon icon={faCheckCircle} className="me-1 text-success" />
                              {new Date(r.createdAt).toLocaleString()} by {r.resetBy ?? 'System'}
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
