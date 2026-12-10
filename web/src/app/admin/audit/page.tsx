'use client';

import { faFilter, faRotate } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { AdminShell } from '@/shells/AdminShell';

interface AuditRow {
  id: string;
  action: string;
  actorType: string;
  details?: string | null;
  timestamp: string;
  complaint?: { complaintCode: string; status: string } | null;
}

export default function AdminAuditPage() {
  const [actorFilter, setActorFilter] = useState<
    'ALL' | 'CITIZEN' | 'OFFICER' | 'SYSTEM' | 'ADMIN'
  >('ALL');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: async () => {
      const res = await fetch('/api/audit');
      if (!res.ok) return { logs: [] };
      return (await res.json()) as { logs: AuditRow[] };
    }
  });

  const logs = data?.logs ?? [];
  const filtered = actorFilter === 'ALL' ? logs : logs.filter((l) => l.actorType === actorFilter);

  return (
    <AdminShell>
      <div className="container py-4">
        <div
          className="rounded-3 p-4 mb-4 text-white d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
        >
          <div>
            <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
              RTI Section 4(1)(b) Compliance
            </div>
            <h1 className="h3 fw-bold mb-1">National Audit Trail</h1>
            <p className="small mb-0 text-light">
              {filtered.length} events · Immutable chronological activity log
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

        {/* Actor Filter Bar */}
        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
          <span className="small fw-bold text-secondary">
            <FontAwesomeIcon icon={faFilter} className="me-1" />
            Filter by actor:
          </span>
          <div className="btn-group btn-group-sm">
            {(['ALL', 'CITIZEN', 'OFFICER', 'SYSTEM', 'ADMIN'] as const).map((actor) => (
              <button
                key={actor}
                type="button"
                onClick={() => setActorFilter(actor)}
                className={`btn fw-semibold ${actorFilter === actor ? 'fmr-btn-olive' : 'btn-outline-dark'}`}
              >
                {actor}
              </button>
            ))}
          </div>
        </div>

        <div className="card fmr-card shadow-sm">
          <div className="card-header fmr-card-header fw-semibold small">
            Immutable Grievance &amp; Staff Activity ({filtered.length})
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="fmr-table-head">
                <tr>
                  <th>Grievance Code</th>
                  <th>Action</th>
                  <th>Actor</th>
                  <th>Details</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="text-secondary py-3">
                      Loading audit logs...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-secondary py-3">
                      No audit entries yet.
                    </td>
                  </tr>
                ) : (
                  filtered.map((log) => (
                    <tr key={log.id}>
                      <td className="fw-bold font-monospace">
                        {log.complaint?.complaintCode ?? '—'}
                      </td>
                      <td>
                        <span className="badge fmr-badge-amber">{log.action}</span>
                      </td>
                      <td>
                        <span className="badge fmr-badge-steel">{log.actorType}</span>
                      </td>
                      <td>{log.details ?? '—'}</td>
                      <td className="text-secondary">
                        {new Date(log.timestamp).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
