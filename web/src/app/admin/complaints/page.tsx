'use client';

import {
  faClipboardList,
  faFire,
  faGlobe,
  faRotate,
  faSearch,
  faShieldHalved
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { Suspense, useState } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { AdminShell } from '@/shells/AdminShell';

interface RegistryComplaint {
  id: string;
  complaintCode: string;
  category: string;
  severity: string;
  priorityScore: number;
  status: string;
  address: string;
  escalationLevel: number;
  slaBreached: boolean;
  slaDeadline: string;
  createdAt: string;
  authority?: { code: string; name: string } | null;
}

function AdminComplaintsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialTier = (searchParams.get('tier') as 'escalated' | 'local' | 'all') || 'escalated';

  const [activeTier, setActiveTier] = useState<'escalated' | 'local' | 'all'>(initialTier);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [nowMs] = useState(() => Date.now());

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-all-complaints'],
    queryFn: async () => {
      const res = await fetch('/api/complaints?limit=100');
      if (!res.ok) return { complaints: [] };
      return (await res.json()) as { complaints: RegistryComplaint[] };
    }
  });

  const handleTierChange = (tier: 'escalated' | 'local' | 'all') => {
    setActiveTier(tier);
    router.replace(tier === 'all' ? '/admin/complaints' : `/admin/complaints?tier=${tier}`);
  };

  const complaints = data?.complaints ?? [];
  const filtered = complaints.filter((c) => {
    const matchTier =
      activeTier === 'all'
        ? true
        : activeTier === 'escalated'
          ? c.escalationLevel > 0 || c.slaBreached
          : c.escalationLevel === 0 && !c.slaBreached;
    const matchSearch =
      !search ||
      c.complaintCode.toLowerCase().includes(search.toLowerCase()) ||
      c.address.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const matchSeverity = severityFilter === 'ALL' || c.severity === severityFilter;
    return matchTier && matchSearch && matchStatus && matchSeverity;
  });

  return (
    <div className="container py-4">
      <div
        className="rounded-3 p-4 mb-4 text-white d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
        style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
      >
        <div>
          <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
            <FontAwesomeIcon icon={faClipboardList} className="me-1" />
            Hierarchical Grievance Registry
          </div>
          <h1 className="h3 fw-bold mb-1">Complaints &amp; Escalations Registry</h1>
          <p className="small mb-0 text-light">
            {activeTier === 'escalated'
              ? 'Showing complaints escalated to Command Center due to Local Authority SLA non-performance.'
              : activeTier === 'local'
                ? 'Showing active complaints managed by Local Authorities within SLA.'
                : 'Cross-authority view of all registered civic grievances.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          className="btn btn-sm btn-outline-light fw-semibold"
        >
          <FontAwesomeIcon icon={faRotate} spin={isLoading} className="me-1" />
          Refresh
        </button>
      </div>

      {/* Tier Switcher Tabs */}
      <div className="btn-group w-100 mb-3 flex-wrap" role="group">
        <button
          type="button"
          onClick={() => handleTierChange('escalated')}
          className={`btn btn-sm fw-semibold ${activeTier === 'escalated' ? 'btn-danger' : 'btn-outline-dark'}`}
        >
          <FontAwesomeIcon icon={faFire} className="me-1" />
          Escalated to Command Center {activeTier === 'escalated' ? `(${filtered.length})` : ''}
        </button>
        <button
          type="button"
          onClick={() => handleTierChange('local')}
          className={`btn btn-sm fw-semibold ${activeTier === 'local' ? 'fmr-btn-olive' : 'btn-outline-dark'}`}
        >
          <FontAwesomeIcon icon={faShieldHalved} className="me-1" />
          Local Authority Queue (Within SLA) {activeTier === 'local' ? `(${filtered.length})` : ''}
        </button>
        <button
          type="button"
          onClick={() => handleTierChange('all')}
          className={`btn btn-sm fw-semibold ${activeTier === 'all' ? 'fmr-btn-gold' : 'btn-outline-dark'}`}
        >
          <FontAwesomeIcon icon={faGlobe} className="me-1" />
          All National Grievances {activeTier === 'all' ? `(${filtered.length})` : ''}
        </button>
      </div>

      {/* Search & Filters */}
      <div className="row g-2 mb-3">
        <div className="col-md-6">
          <div className="input-group input-group-sm">
            <span className="input-group-text">
              <FontAwesomeIcon icon={faSearch} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search code, location, or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="col-6 col-md-3">
          <select
            className="form-select form-select-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="VERIFIED">VERIFIED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>
        <div className="col-6 col-md-3">
          <select
            className="form-select form-select-sm"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </div>
      </div>

      {/* Registry Table */}
      <div className="card fmr-card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="fmr-table-head">
              <tr>
                <th>Code</th>
                <th>Category &amp; Severity</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Custody / Authority</th>
                <th>SLA Deadline</th>
                <th>Address</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="text-secondary text-center py-4">
                    Loading grievance registry...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-secondary text-center py-4">
                    No matching complaints found.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const isOverdue =
                    c.slaBreached ||
                    (new Date(c.slaDeadline).getTime() < nowMs &&
                      c.status !== 'RESOLVED' &&
                      c.status !== 'VERIFIED');
                  return (
                    <tr key={c.id} className={c.escalationLevel > 0 ? 'table-danger' : ''}>
                      <td className="fw-bold font-monospace">{c.complaintCode}</td>
                      <td>
                        <div className="fw-semibold">{c.category}</div>
                        <span
                          className={`badge ${
                            c.severity === 'CRITICAL'
                              ? 'bg-danger'
                              : c.severity === 'HIGH'
                                ? 'fmr-badge-amber'
                                : 'fmr-badge-steel'
                          }`}
                        >
                          {c.severity}
                        </span>
                      </td>
                      <td className="fw-bold">{c.priorityScore ?? 50}/100</td>
                      <td>
                        <StatusBadge status={c.status} />
                      </td>
                      <td>
                        {c.escalationLevel > 0 ? (
                          <span className="badge bg-danger">
                            Command Center (L{c.escalationLevel})
                          </span>
                        ) : (
                          <span className="badge fmr-badge-steel">
                            {c.authority?.code ?? 'PWD'} Field Control
                          </span>
                        )}
                      </td>
                      <td>
                        <div>{new Date(c.slaDeadline).toLocaleDateString('en-IN')}</div>
                        {isOverdue && <span className="badge bg-danger">BREACH</span>}
                      </td>
                      <td className="text-truncate" style={{ maxWidth: '180px' }}>
                        {c.address}
                      </td>
                      <td>
                        <Link
                          href={`/track/${c.complaintCode}`}
                          className="btn btn-sm btn-outline-dark"
                        >
                          Dossier
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AdminComplaintsPage() {
  return (
    <AdminShell>
      <Suspense fallback={<div className="container py-4 small">Loading registry...</div>}>
        <AdminComplaintsContent />
      </Suspense>
    </AdminShell>
  );
}
