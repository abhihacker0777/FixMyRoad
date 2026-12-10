'use client';

import { faBolt, faBullseye, faChartColumn } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { OfficerShell } from '@/shells/OfficerShell';
import { useAuthStore } from '@/stores/authStore';

interface ScorecardComplaint {
  id: string;
  category: string;
  status: string;
  slaBreached: boolean;
}

export default function OfficerScorecardPage() {
  const user = useAuthStore((s) => s.user);
  const { data } = useQuery({
    queryKey: ['officer-scorecard-complaints'],
    queryFn: async () => {
      const res = await fetch('/api/complaints?limit=200');
      if (!res.ok) return { complaints: [] };
      return (await res.json()) as { complaints: ScorecardComplaint[] };
    }
  });

  const complaints = data?.complaints ?? [];
  const total = complaints.length;
  const resolved = complaints.filter(
    (c) => c.status === 'RESOLVED' || c.status === 'VERIFIED'
  ).length;
  const breached = complaints.filter((c) => c.slaBreached).length;
  const onTime = Math.max(resolved - breached, 0);
  const slaRate = total > 0 ? Math.round((onTime / total) * 100) : 0;
  const grade = slaRate >= 90 ? 'A+' : slaRate >= 75 ? 'A' : slaRate >= 60 ? 'B' : 'C';
  const gradeColor =
    slaRate >= 90
      ? '#4B5D2A'
      : slaRate >= 75
        ? '#2B313B'
        : slaRate >= 60
          ? 'var(--fmr-amber-text)'
          : '#dc2626';

  return (
    <OfficerShell>
      <div className="container py-4">
        {/* Header + Grade Card */}
        <div
          className="rounded-3 p-4 mb-4 text-white d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
        >
          <div>
            <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
              <FontAwesomeIcon icon={faChartColumn} className="me-1" aria-hidden="true" />
              Your Repair Record
            </div>
            <h1 className="h3 fw-bold mb-1">Your On-Time Scorecard</h1>
            <p className="small mb-0 text-light">
              On-time repair record for {user?.name ?? user?.username ?? 'Field Officer'}
            </p>
          </div>
          <div className="bg-white text-dark rounded-3 px-4 py-3 text-center shadow-sm">
            <div
              className="small text-uppercase fw-bold text-secondary"
              style={{ fontSize: '0.7rem' }}
            >
              Overall Grade
            </div>
            <div className="display-5 fw-bold mb-0" style={{ color: gradeColor }}>
              {grade}
            </div>
            <div className="small text-secondary">{slaRate}% on time</div>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="row g-3 mb-4">
          {[
            ['Assigned to You', total, '#2B313B'],
            ['Fixed', resolved, '#4B5D2A'],
            ['Past Deadline', breached, '#dc2626'],
            ['On-Time Rate', `${slaRate}%`, 'var(--fmr-amber-text)']
          ].map(([label, value, color]) => (
            <div key={String(label)} className="col-6 col-lg-3">
              <div className="card fmr-card shadow-sm">
                <div className="card-body">
                  <div className="small fw-bold text-uppercase text-secondary mb-1">{label}</div>
                  <div className="h2 fw-bold mb-0" style={{ color: String(color) }}>
                    {value}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SLA Compliance Rate Progress Bar */}
        <div className="card fmr-card shadow-sm mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-bold small">
                <FontAwesomeIcon
                  icon={faBullseye}
                  className="me-2"
                  style={{ color: 'var(--fmr-amber-text)' }}
                  aria-hidden="true"
                />
                On-Time Repair Rate
              </span>
              <span className="h5 fw-bold mb-0" style={{ color: gradeColor }}>
                {slaRate}%
              </span>
            </div>
            <div className="progress mb-2" style={{ height: '14px' }}>
              <div
                className="progress-bar"
                role="progressbar"
                aria-label="On-Time Repair Rate"
                aria-valuenow={slaRate}
                aria-valuemin={0}
                aria-valuemax={100}
                style={{ width: `${slaRate}%`, backgroundColor: gradeColor }}
              />
            </div>
            <div className="d-flex justify-content-between small text-secondary fw-semibold">
              <span>0%</span>
              <span style={{ color: 'var(--fmr-amber-text)' }}>60% minimum</span>
              <span style={{ color: '#4B5D2A' }}>90% goal</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Category-wise Breakdown */}
        <div className="card fmr-card shadow-sm">
          <div className="card-header fmr-card-header fw-semibold small">
            <FontAwesomeIcon
              icon={faBolt}
              className="me-2"
              style={{ color: '#F9C36A' }}
              aria-hidden="true"
            />
            Repairs by Problem Type
          </div>
          <div className="card-body d-flex flex-column gap-3">
            {['POTHOLE', 'CRACK', 'WATERLOGGING', 'BROKEN_SURFACE', 'CAVE_IN'].map((cat) => {
              const catC = complaints.filter((c) => c.category === cat);
              const catR = catC.filter(
                (c) => c.status === 'RESOLVED' || c.status === 'VERIFIED'
              ).length;
              const pct = catC.length > 0 ? Math.round((catR / catC.length) * 100) : 0;
              if (catC.length === 0) return null;
              return (
                <div key={cat}>
                  <div className="d-flex justify-content-between small fw-bold mb-1">
                    <span>{cat.replace('_', ' ')}</span>
                    <span className="text-secondary">
                      {catR}/{catC.length} · {pct}%
                    </span>
                  </div>
                  <div className="progress" style={{ height: '8px' }}>
                    <div
                      className="progress-bar fmr-progress-bar"
                      role="progressbar"
                      aria-label={cat.replace('_', ' ')}
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {complaints.length === 0 && (
              <p className="small text-secondary mb-0">No repairs recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </OfficerShell>
  );
}
