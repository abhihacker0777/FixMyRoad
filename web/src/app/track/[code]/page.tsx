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
        if (!res.ok) throw new Error('We could not find a report with that ID.');
        return (await res.json()) as { complaint?: TrackedComplaint };
      })
      .then((d) => setComplaint(d.complaint ?? null))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'We could not find that report.')
      )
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
        body: JSON.stringify({ rating, comment: feedback, verified })
      });
      if (!res.ok) throw new Error('We could not save your feedback. Please try again.');
      setVerifySuccess(true);
      load(code);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : 'We could not save your feedback. Please try again.'
      );
    } finally {
      setVerifying(false);
    }
  };

  return (
    <CitizenShell>
      <div className="container py-4" style={{ maxWidth: '960px' }}>
        {loading ? (
          <LoadingGovt message="Loading your report and repair deadline..." />
        ) : error || !complaint ? (
          <div className="card fmr-card shadow-sm p-5 text-center">
            <FontAwesomeIcon
              icon={faCircleXmark}
              className="fs-1 text-danger mb-3"
              aria-hidden="true"
            />
            <h1 className="h4 fw-bold mb-2">We Could Not Find That Report</h1>
            <p className="small text-secondary mb-3">
              We found no road report with ID <strong className="font-monospace">{code}</strong>.
              Please check the ID and try again.
            </p>
            <div>
              <Link href="/track" className="btn btn-sm fmr-btn-olive">
                <FontAwesomeIcon icon={faArrowLeft} className="me-1" aria-hidden="true" />
                Try Another Report ID
              </Link>
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-4">
            <div>
              <Link href="/track" className="btn btn-sm btn-outline-dark fw-semibold">
                <FontAwesomeIcon icon={faArrowLeft} className="me-1" aria-hidden="true" />
                Back to Your Reports
              </Link>
            </div>

            {/* Header Dossier Card */}
            <div className="card fmr-card shadow-sm">
              <div className="card-header fmr-card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <h1 className="font-monospace fw-bold fs-5 d-inline mb-0">
                    {complaint.complaintCode}
                  </h1>
                  <span className="badge fmr-badge-amber ms-2">{complaint.severity}</span>
                  {complaint.escalationLevel > 0 && (
                    <span className="badge bg-danger ms-2">
                      Sent to Senior Officer (Level {complaint.escalationLevel})
                    </span>
                  )}
                </div>
                <div className="d-flex align-items-center gap-2">
                  <StatusBadge status={complaint.status} />
                  <SlaCountdown
                    deadline={complaint.slaDeadline}
                    status={complaint.status}
                    compact
                  />
                </div>
              </div>

              <div className="card-body d-flex flex-column gap-4">
                <div className="row g-3 small">
                  <div className="col-md-6">
                    <div className="p-3 rounded border bg-light h-100">
                      <div className="fw-bold text-uppercase text-secondary mb-1">
                        <FontAwesomeIcon
                          icon={faBuildingColumns}
                          className="me-1"
                          aria-hidden="true"
                        />
                        Road Team in Charge
                      </div>
                      <div className="fw-bold">
                        {complaint.authority?.name ?? 'Local City or Road Department'}
                      </div>
                      <div className="text-secondary mt-1">
                        <FontAwesomeIcon icon={faUser} className="me-1" aria-hidden="true" />
                        Officer: {complaint.assignedOfficerName ?? 'Local Road Engineer'}
                      </div>
                      {complaint.assignedOfficerPhone && (
                        <div className="text-secondary">
                          <FontAwesomeIcon icon={faPhone} className="me-1" aria-hidden="true" />
                          Helpline: {complaint.assignedOfficerPhone}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="p-3 rounded border bg-light h-100">
                      <div className="fw-bold text-uppercase text-secondary mb-1">
                        <FontAwesomeIcon icon={faLocationDot} className="me-1" aria-hidden="true" />
                        Problem Type &amp; Location
                      </div>
                      <div className="fw-bold">
                        {complaint.category} · {complaint.roadCategory}
                      </div>
                      <div className="text-secondary mt-1">{complaint.address}</div>
                      <div className="text-secondary mt-1">
                        <FontAwesomeIcon icon={faCalendar} className="me-1" aria-hidden="true" />
                        Reported on: {new Date(complaint.createdAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>

                {complaint.description && (
                  <div className="p-3 rounded border bg-light small">
                    <strong>Report Details:</strong> {complaint.description}
                  </div>
                )}

                {/* Photographic Evidence (Before & After) */}
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="small fw-bold mb-1">Photo Before Repair</div>
                    <img
                      src={complaint.blurredPhotoUrl || complaint.photoUrl}
                      alt="Photo of the road problem before repair"
                      className="rounded border w-100"
                      style={{ height: '240px', objectFit: 'cover' }}
                    />
                  </div>
                  <div className="col-md-6">
                    <div className="small fw-bold mb-1">Photo After Repair</div>
                    {complaint.resolutionPhotoUrl ? (
                      <img
                        src={complaint.resolutionPhotoUrl}
                        alt="Photo of the fixed road"
                        className="rounded border w-100"
                        style={{ height: '240px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        className="rounded border bg-light d-flex align-items-center justify-content-center text-secondary small text-center px-3"
                        style={{ height: '240px' }}
                      >
                        Waiting for the road crew to upload a photo of the finished repair.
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
                  <FontAwesomeIcon
                    icon={faTriangleExclamation}
                    className="me-2"
                    aria-hidden="true"
                  />
                  Missed Deadline Alerts ({complaint.escalations.length})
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
                <div className="card-header fmr-card-header small fw-bold">Update History</div>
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
                    aria-hidden="true"
                  />
                  Check &amp; Rate the Repair
                </div>
                <div className="card-body d-flex flex-column gap-3">
                  <div className="d-flex align-items-center gap-2">
                    <span className="small fw-semibold">How good is the repair?</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} out of 5 stars`}
                        aria-pressed={star <= rating}
                        className="btn btn-sm px-2 border-0"
                        onClick={() => setRating(star)}
                      >
                        <FontAwesomeIcon
                          icon={faStar}
                          style={{ color: star <= rating ? 'var(--fmr-amber-text)' : '#7a766f' }}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    aria-label="Share your feedback on the repair"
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
                      <FontAwesomeIcon icon={faCheckCircle} className="me-1" aria-hidden="true" />
                      Yes, It Is Fixed
                    </button>
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={() => void handleCitizenFeedback(false)}
                      className="btn btn-sm btn-outline-danger fw-semibold"
                    >
                      No, Not Fixed — Reopen Report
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
