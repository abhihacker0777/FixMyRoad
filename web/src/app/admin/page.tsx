'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClipboardList,
  faClock,
  faShieldHalved,
  faTrophy
} from '@fortawesome/free-solid-svg-icons';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { HomeMetrics } from '@/components/HomeMetrics';

type ComplaintRow = {
  id: string;
  complaint_code?: string;
  complaintCode?: string;
  category: string;
  severity: string;
  status: string;
  address: string;
  sla_deadline?: string;
  slaDeadline?: string;
};

export default function AdminPage() {
  const [auditCode, setAuditCode] = useState('');

  const complaintsQuery = useQuery({
    queryKey: ['admin-complaints'],
    queryFn: async () => {
      const res = await fetch('/api/complaints');
      return (await res.json()) as { complaints: ComplaintRow[] };
    }
  });

  const escalationsQuery = useQuery({
    queryKey: ['admin-escalations'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/escalations');
      return (await res.json()) as { escalations: ComplaintRow[] };
    }
  });

  const leaderboardQuery = useQuery({
    queryKey: ['admin-leaderboard'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/leaderboard');
      return (await res.json()) as { total: number; resolved: number; resolutionRate: number };
    }
  });

  const auditQuery = useQuery({
    queryKey: ['admin-audit', auditCode],
    enabled: auditCode.trim().length >= 4,
    queryFn: async () => {
      const res = await fetch(`/api/audit/${encodeURIComponent(auditCode.trim())}`);
      return (await res.json()) as {
        logs?: Array<{ id: string; action: string; created_at: string }>;
      };
    }
  });

  return (
    <main>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1">
            <FontAwesomeIcon
              icon={faShieldHalved}
              className="me-2 text-saffron"
              aria-hidden="true"
            />
            Command Control HQ
          </h1>
          <p className="text-secondary small mb-0">
            Real-time SLA monitoring, escalations, and append-only audit logs.
          </p>
        </div>
        <Link className="btn btn-outline-dark btn-sm" href="/">
          Back to Portal
        </Link>
      </div>

      <section className="mb-4">
        <HomeMetrics />
      </section>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white fw-bold d-flex justify-content-between align-items-center">
              <span>
                <FontAwesomeIcon
                  icon={faClipboardList}
                  className="me-2 text-navy"
                  aria-hidden="true"
                />
                Active Complaints
              </span>
              <span className="badge text-bg-dark">
                {complaintsQuery.data?.complaints.length ?? 0}
              </span>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="table-light">
                  <tr>
                    <th>Code</th>
                    <th>Category</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Location</th>
                  </tr>
                </thead>
                <tbody>
                  {(complaintsQuery.data?.complaints ?? []).map((item) => (
                    <tr key={item.id}>
                      <td className="fw-semibold">{item.complaint_code ?? item.complaintCode}</td>
                      <td>{item.category}</td>
                      <td>
                        <span className="badge text-bg-warning">{item.severity}</span>
                      </td>
                      <td>
                        <span className="badge text-bg-secondary">{item.status}</span>
                      </td>
                      <td>{item.address}</td>
                    </tr>
                  ))}
                  {!complaintsQuery.data?.complaints.length && (
                    <tr>
                      <td colSpan={5} className="text-center text-secondary py-4">
                        No complaints recorded yet. Submit one from /report.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4 d-flex flex-column gap-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-bold">
              <FontAwesomeIcon icon={faClock} className="me-2 text-danger" aria-hidden="true" />
              SLA Escalations ({escalationsQuery.data?.escalations?.length ?? 0})
            </div>
            <div className="card-body small">
              {(escalationsQuery.data?.escalations ?? []).length === 0 ? (
                <p className="text-secondary mb-0">No overdue SLA escalations.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {(escalationsQuery.data?.escalations ?? []).map((esc) => (
                    <li key={esc.id} className="list-group-item px-0">
                      <strong>{esc.complaint_code ?? esc.complaintCode}</strong> — {esc.address}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-bold">
              <FontAwesomeIcon icon={faTrophy} className="me-2 text-saffron" aria-hidden="true" />
              SLA Leaderboard
            </div>
            <div className="card-body small">
              <div className="d-flex justify-content-between mb-1">
                <span>Resolution Rate</span>
                <strong>{leaderboardQuery.data?.resolutionRate ?? 0}%</strong>
              </div>
              <div
                className="progress"
                role="progressbar"
                aria-valuenow={leaderboardQuery.data?.resolutionRate ?? 0}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="progress-bar bg-success"
                  style={{ width: `${leaderboardQuery.data?.resolutionRate ?? 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-bold">Audit Log Lookup</div>
            <div className="card-body small">
              <input
                className="form-control form-control-sm mb-2"
                placeholder="Enter code (e.g. FMR-1A2B3C)"
                value={auditCode}
                onChange={(e) => setAuditCode(e.target.value)}
              />
              {(auditQuery.data?.logs ?? []).map((log) => (
                <div key={log.id} className="border-bottom py-1">
                  <strong>{log.action}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
