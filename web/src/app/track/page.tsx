'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

type TrackedComplaint = {
  complaint_code?: string;
  complaintCode?: string;
  address: string;
  category: string;
  severity: string;
  status: string;
};

function TrackContent() {
  const searchParams = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') ?? '');

  const listQuery = useQuery({
    queryKey: ['track-list'],
    queryFn: async () => {
      const res = await fetch('/api/track/list');
      return (await res.json()) as { complaints: TrackedComplaint[] };
    }
  });

  const lookupQuery = useQuery({
    queryKey: ['track-code', code],
    enabled: code.trim().length >= 4,
    queryFn: async () => {
      const res = await fetch(`/api/track/${encodeURIComponent(code.trim())}`);
      if (!res.ok) throw new Error('Complaint not found');
      return (await res.json()) as { complaint: TrackedComplaint };
    }
  });

  return (
    <main className="container py-5">
      <nav aria-label="breadcrumb" className="mb-3 small">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link href="/">Home</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Track Grievance
          </li>
        </ol>
      </nav>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 fw-bold mb-0 gov-section-title">Track a complaint</h1>
        <Link className="btn btn-outline-dark btn-sm" href="/">
          Back home
        </Link>
      </div>
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <label className="form-label fw-semibold" htmlFor="trackingCode">
            Tracking code
          </label>
          <input
            id="trackingCode"
            className="form-control"
            placeholder="e.g. FMR-1A2B3C"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          {lookupQuery.data?.complaint && (
            <div className="alert alert-light border mt-3 mb-0">
              <strong>
                {lookupQuery.data.complaint.complaint_code ??
                  lookupQuery.data.complaint.complaintCode}
              </strong>{' '}
              — {lookupQuery.data.complaint.status} ({lookupQuery.data.complaint.category})
            </div>
          )}
        </div>
      </div>
      <h2 className="h5 mb-3">Recent complaints</h2>
      <div className="list-group">
        {(listQuery.data?.complaints ?? []).map((item, idx) => (
          <div key={item.complaint_code ?? item.complaintCode ?? idx} className="list-group-item">
            <div className="d-flex justify-content-between">
              <strong>{item.complaint_code ?? item.complaintCode}</strong>
              <span className="badge text-bg-secondary">{item.status}</span>
            </div>
            <div className="small text-secondary">{item.address}</div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="container py-5">Loading tracker…</div>}>
      <TrackContent />
    </Suspense>
  );
}
