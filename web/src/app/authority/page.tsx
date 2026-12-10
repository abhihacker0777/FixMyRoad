'use client';

import {
  faCheckCircle,
  faClock,
  faEye,
  faFire,
  faLocationDot,
  faRotate,
  faShieldHalved,
  faTriangleExclamation,
  faWrench
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useState } from 'react';
import { GoogleDetailMap } from '@/components/GoogleDetailMap';
import { SlaCountdown } from '@/components/SlaCountdown';
import { StatusBadge } from '@/components/StatusBadge';
import { OfficerShell } from '@/shells/OfficerShell';

interface OfficerComplaint {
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
  slaBreached: boolean;
  escalationLevel: number;
  createdAt: string;
}

export default function AuthorityPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'RESOLVED'>('ACTIVE');
  const [selectedComplaint, setSelectedComplaint] = useState<OfficerComplaint | null>(null);
  const [inspectComplaint, setInspectComplaint] = useState<OfficerComplaint | null>(null);
  const [newStatus, setNewStatus] = useState('IN_PROGRESS');
  const [resolutionRemarks, setResolutionRemarks] = useState('');
  const [resolutionPhoto, setResolutionPhoto] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [nowMs] = useState(() => Date.now());

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['officer-complaints'],
    queryFn: async () => {
      const res = await fetch('/api/complaints?limit=100');
      if (!res.ok) return { complaints: [] };
      return (await res.json()) as { complaints: OfficerComplaint[] };
    }
  });

  const updateStatus = useMutation({
    mutationFn: async (payload: {
      id: string;
      status: string;
      resolutionPhotoUrl?: string;
      resolutionRemarks?: string;
    }) => {
      const res = await fetch(`/api/complaints/${payload.id}/status`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          status: payload.status,
          resolutionPhotoUrl: payload.resolutionPhotoUrl || undefined,
          resolutionRemarks: payload.resolutionRemarks || undefined
        })
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || 'Update failed');
      }
    },
    onSuccess: () => {
      setSelectedComplaint(null);
      setResolutionRemarks('');
      setResolutionPhoto('');
      void queryClient.invalidateQueries({ queryKey: ['officer-complaints'] });
    }
  });

  const escalateMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/complaints/${id}/escalate`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          reason: 'Local Authority SLA timeout - Escalated to Central Command Center'
        })
      });
      if (!res.ok) throw new Error('Escalation failed');
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['officer-complaints'] });
    }
  });

  const handleResolutionUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/uploads', { method: 'POST', body: formData });
      const json = (await res.json()) as { url?: string };
      if (json.url) setResolutionPhoto(json.url);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const complaints = data?.complaints ?? [];
  const active = complaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'VERIFIED');
  const resolved = complaints.filter((c) => c.status === 'RESOLVED' || c.status === 'VERIFIED');
  const overdue = active.filter(
    (c) => new Date(c.slaDeadline).getTime() < nowMs || c.slaBreached || c.escalationLevel > 0
  );
  const filtered = activeTab === 'ACTIVE' ? active : resolved;

  return (
    <OfficerShell>
      <div className="container py-4">
        {/* Officer Identity Banner */}
        <div
          className="rounded-3 p-4 mb-4 text-white d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
          style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
        >
          <div>
            <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
              <FontAwesomeIcon icon={faShieldHalved} className="me-2" />
              Tier-1 Local Authority Field Operations Portal
            </div>
            <h1 className="h3 fw-bold mb-1">My Complaint Queue &amp; Dispatch</h1>
            <p className="small mb-0 text-light">
              Complaints remain under local control. Unresolved cases past SLA automatically
              escalate to the State Authority.
            </p>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <div className="px-3 py-2 rounded-3 text-center border border-secondary bg-dark bg-opacity-50">
              <div className="h4 fw-bold mb-0">{active.length}</div>
              <div
                className="small text-uppercase"
                style={{ color: '#F9C36A', fontSize: '0.7rem' }}
              >
                Active
              </div>
            </div>
            <div className="px-3 py-2 rounded-3 text-center border border-secondary bg-dark bg-opacity-50">
              <div className="h4 fw-bold mb-0" style={{ color: '#F09B54' }}>
                {overdue.length}
              </div>
              <div
                className="small text-uppercase"
                style={{ color: '#F9C36A', fontSize: '0.7rem' }}
              >
                Overdue
              </div>
            </div>
            <div className="px-3 py-2 rounded-3 text-center border border-secondary bg-dark bg-opacity-50">
              <div className="h4 fw-bold mb-0">{resolved.length}</div>
              <div
                className="small text-uppercase"
                style={{ color: '#F9C36A', fontSize: '0.7rem' }}
              >
                Resolved
              </div>
            </div>
          </div>
        </div>

        {overdue.length > 0 && (
          <div className="alert alert-warning d-flex align-items-center justify-content-between mb-4">
            <div className="small fw-semibold">
              <FontAwesomeIcon icon={faTriangleExclamation} className="me-2" />
              <strong>{overdue.length}</strong> grievance(s) have exceeded SLA or been escalated to
              State Command.
            </div>
          </div>
        )}

        {/* Filter Tabs + Refresh */}
        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div className="btn-group" role="group">
            <button
              type="button"
              onClick={() => setActiveTab('ACTIVE')}
              className={`btn btn-sm fw-semibold ${activeTab === 'ACTIVE' ? 'fmr-btn-olive' : 'btn-outline-dark'}`}
            >
              Active Queue ({active.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('RESOLVED')}
              className={`btn btn-sm fw-semibold ${activeTab === 'RESOLVED' ? 'fmr-btn-olive' : 'btn-outline-dark'}`}
            >
              Resolved ({resolved.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="btn btn-sm btn-outline-dark fw-semibold"
          >
            <FontAwesomeIcon icon={faRotate} spin={isLoading} className="me-1" />
            Refresh Queue
          </button>
        </div>

        {/* Card-Based Field Queue */}
        {filtered.length === 0 ? (
          <div className="card fmr-card shadow-sm p-5 text-center text-secondary small">
            No complaints in this view.
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {filtered.map((c) => {
              const isBreached =
                c.slaBreached ||
                c.escalationLevel > 0 ||
                (new Date(c.slaDeadline).getTime() < nowMs &&
                  c.status !== 'RESOLVED' &&
                  c.status !== 'VERIFIED');
              return (
                <div
                  key={c.id}
                  className="card fmr-card shadow-sm"
                  style={{
                    borderColor: isBreached ? '#dc2626' : '#9E9991',
                    borderWidth: isBreached ? '1.5px' : '1px'
                  }}
                >
                  <div className="card-body d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                    <div className="d-flex align-items-start gap-3">
                      <img
                        src={c.photoUrl}
                        alt={c.complaintCode}
                        className="rounded-3 border flex-shrink-0"
                        style={{ width: '88px', height: '88px', objectFit: 'cover' }}
                      />
                      <div className="d-flex flex-column gap-1">
                        <div className="d-flex flex-wrap align-items-center gap-2">
                          <Link
                            href={`/authority/inspect/${c.complaintCode}`}
                            className="fw-bold font-monospace text-decoration-none"
                            style={{ color: '#2B313B' }}
                          >
                            {c.complaintCode}
                          </Link>
                          <StatusBadge status={c.status} />
                          {c.escalationLevel > 0 && (
                            <span className="badge bg-danger">
                              ESCALATED TO COMMAND CENTER (L{c.escalationLevel})
                            </span>
                          )}
                        </div>
                        <div className="small fw-semibold" style={{ color: '#2B313B' }}>
                          {c.category} · Severity: {c.severity} · {c.roadCategory}
                        </div>
                        <div className="small text-secondary">
                          <FontAwesomeIcon icon={faLocationDot} className="me-1" />
                          {c.address}
                        </div>
                        <div className="d-flex flex-wrap align-items-center gap-2 small">
                          <SlaCountdown deadline={c.slaDeadline} status={c.status} />
                          {isBreached && (
                            <span className="text-danger fw-semibold">
                              SLA Breached · Transferred to Ministry
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                      {c.status !== 'RESOLVED' && c.status !== 'VERIFIED' && (
                        <>
                          <button
                            type="button"
                            className="btn btn-sm fmr-btn-olive fw-semibold"
                            onClick={() => {
                              setSelectedComplaint(c);
                              setNewStatus(c.status === 'SUBMITTED' ? 'IN_PROGRESS' : 'RESOLVED');
                            }}
                          >
                            <FontAwesomeIcon icon={faWrench} className="me-1" />
                            Update Status
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => escalateMutation.mutate(c.id)}
                            title="Simulate SLA Escalation"
                          >
                            <FontAwesomeIcon icon={faFire} />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark fw-semibold"
                        onClick={() => setInspectComplaint(c)}
                      >
                        <FontAwesomeIcon icon={faEye} className="me-1" />
                        Inspect
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Inspect Modal */}
        {inspectComplaint && (
          <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1}>
            <div className="modal-dialog modal-lg modal-dialog-scrollable">
              <div className="modal-content">
                <div className="modal-header fmr-card-header">
                  <h5 className="modal-title fw-bold">
                    Inspect Grievance: {inspectComplaint.complaintCode}
                  </h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={() => setInspectComplaint(null)}
                  />
                </div>
                <div className="modal-body d-flex flex-column gap-3">
                  <div className="d-flex flex-wrap gap-2 align-items-center">
                    <StatusBadge status={inspectComplaint.status} />
                    <span className="badge fmr-badge-amber">{inspectComplaint.severity}</span>
                    <span className="badge fmr-badge-steel">{inspectComplaint.category}</span>
                    <SlaCountdown
                      deadline={inspectComplaint.slaDeadline}
                      status={inspectComplaint.status}
                    />
                  </div>
                  <p className="small mb-0">
                    <strong>Address:</strong> {inspectComplaint.address}
                  </p>
                  {inspectComplaint.description && (
                    <p className="small mb-0">
                      <strong>Description:</strong> {inspectComplaint.description}
                    </p>
                  )}
                  <div className="row g-3">
                    <div className="col-md-6">
                      <div className="small fw-bold mb-1">Citizen Evidence Photo</div>
                      <img
                        src={inspectComplaint.photoUrl}
                        alt={inspectComplaint.complaintCode}
                        className="img-fluid rounded border"
                        style={{ maxHeight: '240px', objectFit: 'cover', width: '100%' }}
                      />
                    </div>
                    <div className="col-md-6">
                      <GoogleDetailMap
                        latitude={inspectComplaint.latitude}
                        longitude={inspectComplaint.longitude}
                        complaintCode={inspectComplaint.complaintCode}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <Link
                    href={`/authority/inspect/${inspectComplaint.complaintCode}`}
                    className="btn btn-sm fmr-btn-olive"
                  >
                    Open Full Inspection Page
                  </Link>
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => setInspectComplaint(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Update Status Modal */}
        {selectedComplaint && (
          <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1}>
            <div className="modal-dialog">
              <form
                className="modal-content"
                onSubmit={(e) => {
                  e.preventDefault();
                  updateStatus.mutate({
                    id: selectedComplaint.id,
                    status: newStatus,
                    resolutionPhotoUrl: resolutionPhoto || undefined,
                    resolutionRemarks: resolutionRemarks || undefined
                  });
                }}
              >
                <div className="modal-header fmr-card-header">
                  <h5 className="modal-title fw-bold">Update {selectedComplaint.complaintCode}</h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={() => setSelectedComplaint(null)}
                  />
                </div>
                <div className="modal-body d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-bold">New Status</label>
                    <select
                      className="form-select"
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                    >
                      <option value="IN_PROGRESS">IN_PROGRESS (Work Started)</option>
                      <option value="RESOLVED">RESOLVED (Repaired &amp; Closed)</option>
                      <option value="REJECTED">REJECTED (Invalid / Duplicate)</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label small fw-bold">Field Remarks</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={resolutionRemarks}
                      onChange={(e) => setResolutionRemarks(e.target.value)}
                      placeholder="Describe repair work or inspection findings..."
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-bold">
                      <FontAwesomeIcon icon={faClock} className="me-1" />
                      Resolution Proof Photo (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control form-control-sm"
                      onChange={(e) => void handleResolutionUpload(e.target.files?.[0] ?? null)}
                    />
                    {uploadingPhoto && (
                      <div className="small text-secondary mt-1">Uploading...</div>
                    )}
                    {resolutionPhoto && (
                      <div className="small text-success mt-1">
                        <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
                        Proof photo attached
                      </div>
                    )}
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => setSelectedComplaint(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updateStatus.isPending || uploadingPhoto}
                    className="btn btn-sm fmr-btn-olive"
                  >
                    {updateStatus.isPending ? 'Saving...' : 'Save Status Update'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </OfficerShell>
  );
}
