'use client';

import React, { useState } from 'react';
import { TurnstileWidget } from '@/components/TurnstileWidget';
import { useOnline } from '@/hooks/useOnline';
import { saveDraftOffline } from '@/lib/idb';
import { useDraftStore } from '@/stores/draftStore';

interface Step4ConfirmProps {
  onSuccess: (complaint: { complaintCode: string; slaDeadline: string; status: string }) => void;
  onBack: () => void;
}

export const Step4Confirm: React.FC<Step4ConfirmProps> = ({ onSuccess, onBack }) => {
  const { draft } = useDraftStore();
  const isOnline = useOnline();
  const [turnstileToken, setTurnstileToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedOffline, setSavedOffline] = useState(false);

  const handleSubmit = async () => {
    setErrorMsg(null);
    if (!isOnline) {
      await saveDraftOffline({
        id: crypto.randomUUID(),
        photoDataUrl: draft.photoDataUrl ?? '',
        latitude: draft.latitude ?? 28.6139,
        longitude: draft.longitude ?? 77.209,
        address: draft.address,
        category: draft.category,
        severity: draft.severity,
        roadCategory: draft.roadCategory,
        description: draft.description
      });
      setSavedOffline(true);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          category: draft.category,
          severity: draft.severity,
          roadCategory: draft.roadCategory,
          address: draft.address,
          pincode: draft.pincode,
          description: draft.description,
          latitude: draft.latitude ?? 28.6139,
          longitude: draft.longitude ?? 77.209,
          photoUrl: draft.photoUrl || '/emblem.svg',
          turnstileToken
        })
      });
      const data = (await res.json()) as {
        error?: string;
        complaint?: { complaintCode: string; slaDeadline: string; status: string };
      };
      if (!res.ok || !data.complaint) {
        setErrorMsg(data.error ?? 'Could not submit grievance.');
      } else {
        onSuccess(data.complaint);
      }
    } catch {
      setErrorMsg('Network error submitting grievance.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="h5 fw-bold mb-1" style={{ color: '#2B313B' }}>
        Step 4: Review &amp; Submit Statutory Grievance
      </h2>
      <p className="small mb-3" style={{ color: '#5C636E' }}>
        Confirm the evidence, location, and SLA tier before filing.
      </p>

      <div className="card fmr-card mb-3">
        <div className="card-body small">
          {draft.photoDataUrl && (
            <div className="mb-3">
              <img
                src={draft.photoDataUrl}
                alt="Road hazard evidence"
                className="img-fluid rounded border"
                style={{ maxHeight: '160px', objectFit: 'cover' }}
              />
            </div>
          )}
          <div className="row g-2">
            <div className="col-sm-6">
              <strong>Category:</strong> {draft.category}
            </div>
            <div className="col-sm-6">
              <strong>Severity:</strong>{' '}
              <span className="badge fmr-badge-amber">{draft.severity}</span>
            </div>
            <div className="col-sm-6">
              <strong>Road Type:</strong> {draft.roadCategory}
            </div>
            <div className="col-sm-6">
              <strong>Coordinates:</strong> {(draft.latitude ?? 28.6139).toFixed(4)},{' '}
              {(draft.longitude ?? 77.209).toFixed(4)}
            </div>
            <div className="col-12">
              <strong>Address:</strong> {draft.address} {draft.pincode ? `(${draft.pincode})` : ''}
            </div>
            {draft.description && (
              <div className="col-12">
                <strong>Description:</strong> {draft.description}
              </div>
            )}
          </div>
        </div>
      </div>

      <TurnstileWidget action="report" onToken={setTurnstileToken} />

      {savedOffline && (
        <div className="alert alert-info small">
          You are offline. Draft saved locally in IndexedDB and will sync when online.
        </div>
      )}

      {errorMsg && <div className="alert alert-danger small">{errorMsg}</div>}

      <div className="d-flex justify-content-between mt-3">
        <button type="button" className="btn btn-outline-secondary" onClick={onBack}>
          ← Back
        </button>
        <button
          type="button"
          className="btn fmr-btn-olive btn-lg fw-semibold"
          disabled={submitting}
          onClick={handleSubmit}
        >
          {submitting ? 'Filing Grievance…' : 'Submit Official Grievance'}
        </button>
      </div>
    </div>
  );
};
