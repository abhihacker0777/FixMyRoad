'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckDouble, faTools } from '@fortawesome/free-solid-svg-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

type OfficerComplaint = {
  id: string;
  complaint_code?: string;
  complaintCode?: string;
  category: string;
  severity: string;
  status: string;
  address: string;
};

export default function AuthorityPage() {
  const queryClient = useQueryClient();
  const [remarks, setRemarks] = useState<Record<string, string>>({});

  const { data } = useQuery({
    queryKey: ['officer-complaints'],
    queryFn: async () => {
      const res = await fetch('/api/complaints');
      return (await res.json()) as { complaints: OfficerComplaint[] };
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (vars: {
      id: string;
      status: 'IN_PROGRESS' | 'RESOLVED';
      resolutionRemarks?: string;
    }) => {
      const res = await fetch(`/api/complaints/${vars.id}/status`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status: vars.status, resolutionRemarks: vars.resolutionRemarks })
      });
      if (!res.ok) throw new Error('Status update failed (requires staff Supabase session)');
      return res.json();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['officer-complaints'] });
    }
  });

  return (
    <main>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1">
            <FontAwesomeIcon icon={faTools} className="me-2 text-saffron" aria-hidden="true" />
            Officer Field Portal
          </h1>
          <p className="text-secondary small mb-0">
            Assigned road-hazard complaints, SLA priority, and resolution verification.
          </p>
        </div>
        <Link className="btn btn-outline-dark btn-sm" href="/">
          Back to Portal
        </Link>
      </div>

      {updateMutation.isError && (
        <div className="alert alert-warning small" role="alert">
          {updateMutation.error.message}
        </div>
      )}

      <div className="row g-3">
        {(data?.complaints ?? []).map((item) => (
          <div key={item.id} className="col-md-6">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <strong>{item.complaint_code ?? item.complaintCode}</strong>
                  <span className="badge text-bg-secondary">{item.status}</span>
                </div>
                <p className="small text-secondary mb-2">
                  {item.category} ({item.severity}) — {item.address}
                </p>
                <input
                  className="form-control form-control-sm mb-2"
                  placeholder="Resolution remarks"
                  value={remarks[item.id] ?? ''}
                  onChange={(e) => setRemarks((prev) => ({ ...prev, [item.id]: e.target.value }))}
                />
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => updateMutation.mutate({ id: item.id, status: 'IN_PROGRESS' })}
                  >
                    Mark In Progress
                  </button>
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={() =>
                      updateMutation.mutate({
                        id: item.id,
                        status: 'RESOLVED',
                        resolutionRemarks: remarks[item.id]
                      })
                    }
                  >
                    <FontAwesomeIcon icon={faCheckDouble} className="me-1" aria-hidden="true" />
                    Resolve
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {!data?.complaints.length && (
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-body text-secondary small">No complaints queued right now.</div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
