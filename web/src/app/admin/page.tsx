'use client';

import {
  faArrowRight,
  faCircleCheck,
  faCircleExclamation,
  faFire,
  faRotate,
  faShieldHalved,
  faTrophy,
  faUsers
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import React from 'react';
import { SuperAdminPanel } from '@/components/SuperAdminPanel';
import { AdminShell } from '@/shells/AdminShell';
import { useAuthStore } from '@/stores/authStore';

export default function AdminPage() {
  const user = useAuthStore((s) => s.user);
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const metricsQuery = useQuery({
    queryKey: ['admin-metrics'],
    enabled: !isSuperAdmin,
    queryFn: async () =>
      (await (await fetch('/api/dashboard/metrics')).json()) as {
        total: number;
        resolved: number;
        critical: number;
        slaCompliancePercent: number;
      }
  });

  const escalationsQuery = useQuery({
    queryKey: ['admin-escalations'],
    enabled: !isSuperAdmin,
    queryFn: async () =>
      (await (await fetch('/api/dashboard/escalations')).json()) as {
        escalations: Array<{
          id: string;
          complaintCode: string;
          severity: string;
          status: string;
        }>;
      }
  });

  const leaderboardQuery = useQuery({
    queryKey: ['admin-leaderboard'],
    enabled: !isSuperAdmin,
    queryFn: async () =>
      (await (await fetch('/api/dashboard/leaderboard')).json()) as {
        leaderboard: Array<{
          code: string;
          department: string;
          total: number;
          compliancePercent: number;
        }>;
      }
  });

  if (isSuperAdmin) {
    return (
      <AdminShell>
        <SuperAdminPanel />
      </AdminShell>
    );
  }

  const total = metricsQuery.data?.total ?? 0;
  const resolved = metricsQuery.data?.resolved ?? 0;
  const escalatedCount = escalationsQuery.data?.escalations.length ?? 0;
  const localActiveCount = Math.max(total - resolved - escalatedCount, 0);

  return (
    <AdminShell>
      <div className="container py-4">
        {/* Header */}
        <div
          className="rounded-3 p-4 mb-4 text-white d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
          style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
        >
          <div>
            <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
              State Administration &amp; Inter-Agency Desk
            </div>
            <h1 className="h3 fw-bold mb-1">State Road Grievance &amp; SLA Dashboard</h1>
            <p className="small mb-0 text-light">
              Real-time inter-agency monitoring of NHAI, State PWDs, and Municipal Corporations.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link href="/admin/escalations" className="btn btn-sm btn-danger fw-semibold">
              <FontAwesomeIcon icon={faCircleExclamation} className="me-1" />
              Breach Monitor
            </Link>
            <Link href="/admin/leaderboard" className="btn btn-sm fmr-btn-gold fw-semibold">
              <FontAwesomeIcon icon={faTrophy} className="me-1" />
              Leaderboard
            </Link>
            <button
              type="button"
              onClick={() => {
                void metricsQuery.refetch();
                void escalationsQuery.refetch();
                void leaderboardQuery.refetch();
              }}
              className="btn btn-sm btn-outline-light fw-semibold"
            >
              <FontAwesomeIcon icon={faRotate} className="me-1" />
              Refresh
            </button>
          </div>
        </div>

        {/* Hierarchical Escalation Protocol Banner */}
        <div className="alert alert-warning d-flex align-items-start gap-3 mb-4">
          <FontAwesomeIcon icon={faShieldHalved} className="fs-5 mt-1" />
          <div className="small">
            <div className="fw-bold text-uppercase mb-1">
              Hierarchical Escalation Protocol Enforced
            </div>
            When a citizen reports a grievance, it is{' '}
            <strong>routed directly to the competent Local Authority &amp; Field Engineer</strong>.
            Grievances are{' '}
            <strong>
              only escalated to this Command Center if the local authority fails to resolve them
              within statutory SLA deadlines
            </strong>
            .
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="row g-3 mb-4">
          {[
            [
              'Escalated to Command Center',
              escalatedCount,
              'Action Required: Local authority SLA exceeded',
              faFire,
              '#dc2626'
            ],
            [
              'Active in Local Authority',
              localActiveCount,
              'Under field engineer care within SLA',
              faUsers,
              '#5E7186'
            ],
            [
              'National SLA Rate',
              `${metricsQuery.data?.slaCompliancePercent ?? 100}%`,
              'Inter-agency compliance average',
              faShieldHalved,
              '#2B313B'
            ],
            [
              'Verified Closures',
              resolved,
              'Citizen-inspected completions',
              faCircleCheck,
              '#4B5D2A'
            ]
          ].map(([label, val, note, icon, color]) => (
            <div key={String(label)} className="col-6 col-lg-3">
              <div className="card fmr-card shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="small text-secondary fw-bold text-uppercase">
                      {String(label)}
                    </span>
                    <FontAwesomeIcon
                      icon={icon as typeof faFire}
                      style={{ color: String(color) }}
                    />
                  </div>
                  <div className="h2 fw-bold mb-1" style={{ color: String(color) }}>
                    {String(val)}
                  </div>
                  <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                    {String(note)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 3 Quick Action Cards */}
        <div className="row g-3 mb-4">
          {[
            [
              '/admin/complaints',
              'Command Center Queue',
              `${escalatedCount} escalated cases requiring HQ action`
            ],
            [
              '/admin/sla-rules',
              'Statutory SLA Matrix',
              'Turnaround deadlines & 4-tier escalation hierarchy'
            ],
            ['/admin/audit', 'National Audit Trail', 'Tamper-evident legal ledger']
          ].map(([href, title, sub]) => (
            <div key={String(href)} className="col-md-4">
              <Link
                href={String(href)}
                className="card fmr-card shadow-sm text-decoration-none h-100"
              >
                <div className="card-body d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-bold small" style={{ color: '#2B313B' }}>
                      {title}
                    </div>
                    <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                      {sub}
                    </div>
                  </div>
                  <FontAwesomeIcon icon={faArrowRight} style={{ color: '#4B5D2A' }} />
                </div>
              </Link>
            </div>
          ))}
        </div>

        <div className="row g-4">
          <div className="col-lg-6">
            <div className="card fmr-card shadow-sm h-100">
              <div className="card-header fmr-card-header fw-semibold small">
                SLA Breach &amp; Escalation Monitor
              </div>
              <div className="card-body">
                {escalatedCount === 0 ? (
                  <p className="text-secondary small mb-0">No active SLA breaches.</p>
                ) : (
                  <ul className="list-group list-group-flush small">
                    {escalationsQuery.data?.escalations.map((item) => (
                      <li
                        key={item.id}
                        className="list-group-item px-0 d-flex justify-content-between"
                      >
                        <Link
                          href={`/track/${item.complaintCode}`}
                          className="fw-bold text-decoration-none"
                        >
                          {item.complaintCode}
                        </Link>
                        <span className="badge fmr-badge-amber">{item.severity}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card fmr-card shadow-sm h-100">
              <div className="card-header fmr-card-header fw-semibold small">
                Authority SLA Leaderboard
              </div>
              <div className="card-body">
                {(leaderboardQuery.data?.leaderboard ?? []).map((row) => (
                  <div key={row.code} className="mb-3">
                    <div className="d-flex justify-content-between small fw-semibold mb-1">
                      <span>{row.department}</span>
                      <span>{row.compliancePercent}%</span>
                    </div>
                    <div className="progress" style={{ height: '8px' }}>
                      <div
                        className="progress-bar fmr-progress-bar"
                        style={{ width: `${row.compliancePercent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
