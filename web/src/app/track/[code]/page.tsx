'use client';

import {
  faArrowLeft,
  faBuildingColumns,
  faCalendar,
  faCheckCircle,
  faCircleXmark,
  faLocationDot,
  faPhone,
  faShieldHalved,
  faStar,
  faTriangleExclamation,
  faUser
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { GoogleDetailMap } from '@/components/GoogleDetailMap';
import { LoadingGovt } from '@/components/LoadingGovt';
import { SlaCountdown } from '@/components/SlaCountdown';
import { StatusBadge } from '@/components/StatusBadge';
import { Timeline } from '@/components/Timeline';
import { CitizenShell } from '@/shells/CitizenShell';

interface TrackedComplaint {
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
  blurredPhotoUrl?: string | null;
  resolutionPhotoUrl?: string | null;
  resolutionRemarks?: string | null;
  slaDeadline: string;
  slaBreached: boolean;
  escalationLevel: number;
  assignedOfficerName?: string | null;
  assignedOfficerPhone?: string | null;
  citizenVerified?: boolean | null;
  citizenRating?: number | null;
  citizenFeedback?: string | null;
  createdAt: string;
  authority?: { code: string; name: string; nameHi?: string } | null;
  escalations?: Array<{
    id: string;
    fromLevel: number;
    toLevel: number;
    reason: string;
    escalatedToTitle: string;
    escalatedAt: string;
  }>;
  auditLogs?: Array<{
    id: string;
    action: string;
    actorType: string;
    actorId?: string | null;
    details?: string | null;
    timestamp: string;
  }>;
}

export default function TrackDetailPage() {
  const params = useParams<{ code: string }>();
  const code = params?.code ?? '';

  const [complaint, setComplaint] = useState<TrackedComplaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifySuccess, setVerifySuccess] = useState(false);

  const load = (targetCode: string) => {
    fetch(`/api/track/${encodeURIComponent(targetCode)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Complaint not found in national registry');
        return (await res.json()) as { complaint?: TrackedComplaint };
      })
      .then((d) => setComplaint(d.complaint ?? null))
      .catch((err) => setError(err instanceof Error ? err.message : 'Not found'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!code) return;
    load(code);
  }, [code]);

  const handleCitizenFeedback = async (verified: boolean) => {
    if (!complaint) return;
    setVerifying(true);
    try {
      const res = await fetch(`/api/complaints/${complaint.id}/feedback`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ rating, feedback, verified })
      });
      if (!res.ok) throw new Error('Failed to submit feedback');
      setVerifySuccess(true);
      load(code);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to submit feedback');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <CitizenShell>
      <div className="container py-4" style={{ maxWidth: '960px' }}>
        {loading ? (
          <LoadingGovt message="Fetching Official Grievance & SLA Records..." />
        ) : error || !complaint ? (
          <div className="card fmr-card shadow-sm p-5 text-center">
            <FontAwesomeIcon icon={faCircleXmark} className="fs-1 text-danger mb-3" />
            <h2 className="h4 fw-bold mb-2">Complaint Record Not Found</h2>
            <p className="small text-secondary mb-3">
              No record matched reference number <strong className="font-monospace">{code}</strong>.
            </p>
            <div>
              <Link href="/track" className="btn btn-sm fmr-btn-olive">
                <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                Search Another ID
              </Link>
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-4">
            <div>
              <Link href="/track" className="btn btn-sm btn-outline-dark fw-semibold">
                <FontAwesomeIcon icon={faArrowLeft} className="me-1" />
                Back to Tracking Search
              </Link>
            </div>

            {/* Header Dossier Card */}
            <div className="card fmr-card shadow-sm">
              <div className="card-header fmr-card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <span className="font-monospace fw-bold fs-5">{complaint.complaintCode}</span>
                  <span className="badge fmr-badge-amber ms-2">{complaint.severity}</span>
                  {complaint.escalationLevel > 0 && (
                    <span className="badge bg-danger ms-2">
                      Escalated L{complaint.escalationLevel}
                    </span>
                  )}
                </div>
                <div className="d-flex align-items-center gap-2">
                  <StatusBadge status={complaint.status} />
                  <SlaCountdown deadline={complaint.slaDeadline} status={complaint.status} />
                </div>
              </div>

              <div className="card-body d-flex flex-column gap-4">
                <div className="row g-3 small">
                  <div className="col-md-6">
                    <div className="p-3 rounded border bg-light h-100">
                      <div className="fw-bold text-uppercase text-secondary mb-1">
                        <FontAwesomeIcon icon={faBuildingColumns} className="me-1" />
                        Assigned Authority
                      </div>
                      <div className="fw-bold">
                        {complaint.authority?.name ?? 'Municipal / PWD'}
                      </div>
                      <div className="text-secondary mt-1">
                        <FontAwesomeIcon icon={faUser} className="me-1" />
                        Officer: {complaint.assignedOfficerName ?? 'Ward Engineer'}
                      </div>
                      {complaint.assignedOfficerPhone && (
                        <div className="text-secondary">
                          <FontAwesomeIcon icon={faPhone} className="me-1" />
                          Helpline: {complaint.assignedOfficerPhone}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="p-3 rounded border bg-light h-100">
                      <div className="fw-bold text-uppercase text-secondary mb-1">
                        <FontAwesomeIcon icon={faLocationDot} className="me-1" />
                        Hazard Classification &amp; Location
                      </div>
                      <div className="fw-bold">
                        {complaint.category} · {complaint.roadCategory}
                      </div>
                      <div className="text-secondary mt-1">{complaint.address}</div>
                      <div className="text-secondary mt-1">
                        <FontAwesomeIcon icon={faCalendar} className="me-1" />
                        Filed: {new Date(complaint.createdAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>

                {complaint.description && (
                  <div className="p-3 rounded border bg-light small">
                    <strong>Citizen Description:</strong> {complaint.description}
                  </div>
                )}

                {/* Photographic Evidence (Before & After) */}
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="small fw-bold mb-1">Reported Evidence (Before)</div>
                    <img
                      src={complaint.blurredPhotoUrl || complaint.photoUrl}
                      alt="Reported road hazard"
                      className="img-fluid rounded border w-100"
                      style={{ maxHeight: '240px', objectFit: 'cover' }}
                    />
                  </div>
                  <div className="col-md-6">
                    <div className="small fw-bold mb-1">Resolution Proof (After)</div>
                    {complaint.resolutionPhotoUrl ? (
                      <img
                        src={complaint.resolutionPhotoUrl}
                        alt="Resolved road repair"
                        className="img-fluid rounded border w-100"
                        style={{ maxHeight: '240px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        className="rounded border bg-light d-flex align-items-center justify-content-center text-secondary small"
                        style={{ height: '240px' }}
                      >
                        Pending field repair completion photo
                      </div>
                    )}
                  </div>
                </div>

                {/* Google Detail Map */}
                <GoogleDetailMap
                  latitude={complaint.latitude}
                  longitude={complaint.longitude}
                  complaintCode={complaint.complaintCode}
                />
              </div>
            </div>

            {/* Escalation History */}
            {complaint.escalations && complaint.escalations.length > 0 && (
              <div className="card border-danger shadow-sm">
                <div className="card-header bg-danger text-white small fw-bold">
                  <FontAwesomeIcon icon={faTriangleExclamation} className="me-2" />
                  SLA Escalation History ({complaint.escalations.length})
                </div>
                <ul className="list-group list-group-flush small">
                  {complaint.escalations.map((esc) => (
                    <li key={esc.id} className="list-group-item">
                      <strong>
                        Level {esc.fromLevel} → Level {esc.toLevel}
                      </strong>{' '}
                      ({esc.escalatedToTitle}) — {esc.reason}
                      <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                        {new Date(esc.escalatedAt).toLocaleString('en-IN')}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Official Audit Timeline */}
            {complaint.auditLogs && complaint.auditLogs.length > 0 && (
              <div className="card fmr-card shadow-sm">
                <div className="card-header fmr-card-header small fw-bold">
                  Official Audit &amp; Action Timeline
                </div>
                <div className="card-body">
                  <Timeline logs={complaint.auditLogs} />
                </div>
              </div>
            )}

            {/* Citizen Verification & Rating */}
            {complaint.status === 'RESOLVED' && !complaint.citizenVerified && !verifySuccess && (
              <div className="card fmr-card shadow-sm">
                <div className="card-header fmr-card-header small fw-bold">
                  <FontAwesomeIcon
                    icon={faShieldHalved}
                    className="me-2"
                    style={{ color: '#F9C36A' }}
                  />
                  Citizen Repair Verification &amp; Rating
                </div>
                <div className="card-body d-flex flex-column gap-3">
                  <div className="d-flex align-items-center gap-2">
                    <span className="small fw-semibold">Rate repair quality:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="btn btn-sm p-1 border-0"
                        onClick={() => setRating(star)}
                      >
                        <FontAwesomeIcon
                          icon={faStar}
                          style={{ color: star <= rating ? '#F09B54' : '#d1d5db' }}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    className="form-control form-control-sm"
                    rows={2}
                    placeholder="Share your feedback on the repair..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                  />
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={() => void handleCitizenFeedback(true)}
                      className="btn btn-sm fmr-btn-olive fw-semibold"
                    >
                      <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
                      Confirm Repair Completed
                    </button>
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={() => void handleCitizenFeedback(false)}
                      className="btn btn-sm btn-outline-danger fw-semibold"
                    >
                      Not Fixed — Re-open
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </CitizenShell>
  );
}
