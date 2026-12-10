'use client';

import {
  faChevronRight,
  faCircleExclamation,
  faClock,
  faFilter,
  faFire,
  faRotate
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useState } from 'react';
import { AdminShell } from '@/shells/AdminShell';

interface EscalationItem {
  id: string;
  complaintCode: string;
  category: string;
  severity: string;
  address: string;
  escalationLevel: number;
  slaDeadline: string;
  assignedOfficerName?: string | null;
  authority?: { code: string; name: string } | null;
}

export default function AdminEscalationsPage() {
  const [filter, setFilter] = useState<'ALL' | '1' | '2' | '3'>('ALL');
  const [nowMs] = useState(() => Date.now());

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-escalations-list'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/escalations');
      if (!res.ok) return { escalations: [] };
      return (await res.json()) as { escalations: EscalationItem[] };
    }
  });

  const escalations = data?.escalations ?? [];
  const filtered =
    filter === 'ALL'
      ? escalations
      : escalations.filter((e) => String(e.escalationLevel) === filter);

  return (
    <AdminShell>
      <div className="container py-4">
        <div
          className="rounded-3 p-4 mb-4 text-white d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
        >
          <div>
            <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
              <FontAwesomeIcon icon={faFire} className="me-1" aria-hidden="true" />
              Overdue Repairs
            </div>
            <h1 className="h3 fw-bold mb-1">Overdue Reports</h1>
            <p className="small mb-0 text-light">
              {escalations.length} road report{escalations.length !== 1 ? 's' : ''} missed the
              repair deadline.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="btn btn-sm btn-outline-light fw-semibold"
          >
            <FontAwesomeIcon icon={faRotate} spin={isLoading} className="me-1" aria-hidden="true" />
            Refresh Overdue List
          </button>
        </div>

        {/* Level Filter */}
        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
          <span className="small fw-bold text-secondary">
            <FontAwesomeIcon icon={faFilter} className="me-1" aria-hidden="true" />
            Filter by escalation level:
          </span>
          <div className="btn-group btn-group-sm">
            {(['ALL', '1', '2', '3'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`btn fw-semibold ${filter === f ? 'btn-danger' : 'btn-outline-dark'}`}
              >
                {f === 'ALL' ? `All (${escalations.length})` : `Level ${f}`}
              </button>
            ))}
          </div>
        </div>

        {/* Escalation Cards */}
        {filtered.length === 0 ? (
          <div className="card fmr-card shadow-sm p-5 text-center text-secondary">
            <FontAwesomeIcon icon={faCircleExclamation} className="fs-2 mb-2" aria-hidden="true" />
            <p className="small fw-bold mb-0">No overdue reports at this level.</p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {filtered.map((item) => {
              const overdueHours = Math.abs(
                Math.round((nowMs - new Date(item.slaDeadline).getTime()) / 3600000)
              );
              return (
                <div key={item.id} className="card border-danger shadow-sm">
                  <div className="card-body d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                    <div className="d-flex flex-column gap-1">
                      <div className="d-flex flex-wrap align-items-center gap-2">
                        <span className="font-monospace fw-bold">{item.complaintCode}</span>
                        <span className="badge bg-danger">
                          Overdue Level {item.escalationLevel}
                        </span>
                        <span className="badge fmr-badge-steel">
                          {item.authority?.code || 'PWD'}
                        </span>
                      </div>
                      <div className="small fw-bold">
                        {item.category} · {item.severity}
                      </div>
                      <div className="small text-secondary">{item.address}</div>
                      <div className="d-flex gap-3 small">
                        <span className="text-danger fw-bold">
                          <FontAwesomeIcon icon={faClock} className="me-1" aria-hidden="true" />
                          {overdueHours}h overdue
                        </span>
                        <span className="text-secondary">
                          Assigned to: {item.assignedOfficerName || 'No one yet'}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/track/${item.complaintCode}`}
                      className="btn btn-sm fmr-btn-olive fw-semibold flex-shrink-0"
                    >
                      Open Report
                      <FontAwesomeIcon icon={faChevronRight} className="ms-1" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
