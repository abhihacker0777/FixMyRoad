'use client';

import {
  faArrowRight,
  faClock,
  faFileLines,
  faMagnifyingGlass,
  faTriangleExclamation
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StatusBadge } from '@/components/StatusBadge';
import { CitizenShell } from '@/shells/CitizenShell';
import { useAuthStore } from '@/stores/authStore';

type ComplaintRow = {
  id: string;
  complaintCode: string;
  category: string;
  severity: string;
  status: string;
  address: string;
  slaDeadline: string;
  createdAt: string;
};

export default function TrackPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [code, setCode] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);

  const listQuery = useQuery({
    queryKey: ['my-complaints'],
    enabled: isAuthenticated,
    queryFn: async () => {
      const res = await fetch('/api/complaints');
      if (!res.ok) return { complaints: [] };
      return (await res.json()) as { complaints: ComplaintRow[] };
    }
  });

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      setSearchError('Please enter an official grievance tracking number.');
      return;
    }
    setSearchError(null);
    router.push(`/track/${encodeURIComponent(cleaned)}`);
  };

  const complaints = listQuery.data?.complaints ?? [];

  return (
    <CitizenShell>
      <div className="container py-4" style={{ maxWidth: '920px' }}>
        <div className="mb-4">
          <h1 className="h2 fw-bold mb-1" style={{ color: '#2B313B' }}>
            Track Grievance Status &amp; SLA
          </h1>
          <p className="small text-secondary mb-0">
            Enter your official complaint reference number to view assigned engineers, live SLA
            countdowns, and escalation logs.
          </p>
        </div>

        {/* Direct Lookup Form */}
        <form onSubmit={handleLookup} className="card fmr-card shadow-sm mb-4">
          <div className="card-body">
            <label
              htmlFor="trackCodeInput"
              className="form-label small fw-bold text-uppercase text-secondary"
            >
              Official Grievance Tracking Number
            </label>
            <div className="input-group">
              <span className="input-group-text">
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </span>
              <input
                id="trackCodeInput"
                type="text"
                className="form-control font-monospace text-uppercase"
                placeholder="Enter complaint ID (e.g. IN-NHAI-2026-9021)"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
              <button type="submit" className="btn fmr-btn-olive fw-semibold">
                {t('track_btn') || 'Track Status'}
              </button>
            </div>
            {searchError && <div className="text-danger small mt-2">{searchError}</div>}
          </div>
        </form>

        {/* User's Filed Grievances */}
        {!isAuthenticated ? (
          <div className="card fmr-card shadow-sm p-4 text-center">
            <p className="small text-secondary mb-3">
              Sign in with your email OTP to instantly view all grievances filed by you.
            </p>
            <div>
              <Link href="/auth/login?from=/track" className="btn btn-sm fmr-btn-gold fw-semibold">
                Sign In to View My Grievances
              </Link>
            </div>
          </div>
        ) : (
          <div className="card fmr-card shadow-sm">
            <div className="card-header fmr-card-header d-flex justify-content-between align-items-center small fw-bold">
              <span>
                <FontAwesomeIcon icon={faFileLines} className="me-2" style={{ color: '#F9C36A' }} />
                My Submitted Complaints ({complaints.length})
              </span>
              <span className="fw-normal text-light">
                {user?.email || user?.username || 'Citizen Account'}
              </span>
            </div>
            <div className="card-body">
              {listQuery.isLoading ? (
                <p className="text-secondary small mb-0">Loading your grievances...</p>
              ) : complaints.length === 0 ? (
                <div className="text-center py-4">
                  <FontAwesomeIcon
                    icon={faTriangleExclamation}
                    className="fs-3 text-secondary mb-2"
                  />
                  <p className="small text-secondary mb-2">
                    You haven&apos;t filed any grievances yet with this account.
                  </p>
                  <Link href="/report" className="btn btn-sm fmr-btn-olive fw-semibold">
                    Report a road problem now
                    <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                  </Link>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {complaints.map((c) => (
                    <Link
                      key={c.id}
                      href={`/track/${c.complaintCode}`}
                      className="list-group-item list-group-item-action px-0 py-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2"
                    >
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <strong className="font-monospace">{c.complaintCode}</strong>
                          <StatusBadge status={c.status} />
                          <span className="badge fmr-badge-amber">{c.severity}</span>
                        </div>
                        <div className="small fw-semibold">
                          {c.category} · {c.address}
                        </div>
                        <div className="small text-secondary">
                          <FontAwesomeIcon icon={faClock} className="me-1" />
                          Filed: {new Date(c.createdAt).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                      <span className="btn btn-sm btn-outline-dark flex-shrink-0">
                        View Dossier
                        <FontAwesomeIcon icon={faArrowRight} className="ms-1" />
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </CitizenShell>
  );
}
