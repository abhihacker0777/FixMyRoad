'use client';

import { useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { GoogleDetailMap } from '@/components/GoogleDetailMap';
import { SlaCountdown } from '@/components/SlaCountdown';
import { StatusBadge } from '@/components/StatusBadge';
import { Timeline } from '@/components/Timeline';
import { OfficerShell } from '@/shells/OfficerShell';

interface InspectedComplaint {
  id: string;
  complaintCode: string;
  category: string;
  severity: string;
  roadCategory: string;
  status: string;
  address: string;
  description?: string | null;
  latitude: number;
  longitude: number;
  photoUrl: string;
  resolutionPhotoUrl?: string | null;
  resolutionRemarks?: string | null;
  slaDeadline: string;
  createdAt: string;
  auditLogs?: Array<{
    id: string;
    action: string;
    actorType: string;
    actorId?: string | null;
    details?: string | null;
    timestamp: string;
  }>;
}

export default function OfficerInspectPage() {
  const params = useParams<{ code: string }>();
  const code = params?.code ?? '';
  const [complaint, setComplaint] = useState<InspectedComplaint | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!code) return;
    fetch(`/api/track/${encodeURIComponent(code)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setComplaint(d?.complaint ?? null))
      .finally(() => setLoading(false));
  }, [code]);

  return (
    <OfficerShell>
      <div className="container py-4">
        {loading ? (
          <p className="text-secondary small">Loading report details...</p>
        ) : !complaint ? (
          <div className="alert alert-danger">We couldn&apos;t find road report {code}.</div>
        ) : (
          <div className="card fmr-card shadow-sm">
            <div className="card-header fmr-card-header d-flex justify-content-between align-items-center">
              <h1 className="h5 fw-bold mb-0">Road Report: {complaint.complaintCode}</h1>
              <StatusBadge status={complaint.status} />
            </div>
            <div className="card-body d-flex flex-column gap-4">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <span className="badge fmr-badge-amber">{complaint.severity}</span>
                <span className="badge fmr-badge-steel">{complaint.category}</span>
              </div>
              <SlaCountdown deadline={complaint.slaDeadline} status={complaint.status} />
              <p className="small mb-0">
                <strong>Where it is:</strong> {complaint.address}
              </p>
              {complaint.description && (
                <p className="small mb-0">
                  <strong>What the citizen wrote:</strong> {complaint.description}
                </p>
              )}
              <div className="row g-3">
                <div className="col-md-6">
                  <img
                    src={complaint.photoUrl}
                    alt={complaint.complaintCode}
                    className="img-fluid rounded border"
                    style={{ maxHeight: '260px', width: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div className="col-md-6">
                  <GoogleDetailMap
                    latitude={complaint.latitude}
                    longitude={complaint.longitude}
                    complaintCode={complaint.complaintCode}
                  />
                </div>
              </div>
              {complaint.auditLogs && complaint.auditLogs.length > 0 && (
                <div>
                  <h6 className="fw-bold mb-2">Report History</h6>
                  <Timeline logs={complaint.auditLogs} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </OfficerShell>
  );
}
