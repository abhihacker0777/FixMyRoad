'use client';

import { faCalendar, faCheckCircle, faImage, faStar } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { OfficerShell } from '@/shells/OfficerShell';

interface ResolvedComplaint {
  id: string;
  complaintCode: string;
  category: string;
  severity: string;
  status: string;
  address: string;
  photoUrl: string;
  blurredPhotoUrl?: string | null;
  resolutionPhotoUrl?: string | null;
  resolutionRemarks?: string | null;
  citizenRating?: number | null;
  resolvedAt?: string | null;
}

export default function OfficerResolvedPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['officer-resolved-complaints'],
    queryFn: async () => {
      const res = await fetch('/api/complaints?limit=50');
      if (!res.ok) return { complaints: [] };
      return (await res.json()) as { complaints: ResolvedComplaint[] };
    }
  });

  const resolved = (data?.complaints ?? []).filter(
    (c) => c.status === 'RESOLVED' || c.status === 'VERIFIED'
  );

  return (
    <OfficerShell>
      <div className="container py-4">
        {/* Header */}
        <div
          className="rounded-3 p-4 mb-4 text-white d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
        >
          <div>
            <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
              <FontAwesomeIcon icon={faCheckCircle} className="me-1" aria-hidden="true" />
              Finished Repairs
            </div>
            <h1 className="h3 fw-bold mb-1">Roads You Fixed</h1>
            <p className="small mb-0 text-light">
              You finished {resolved.length} {resolved.length === 1 ? 'repair' : 'repairs'} with
              before-and-after photos.
            </p>
          </div>
          <div className="px-4 py-2 rounded-3 text-center border border-secondary bg-dark bg-opacity-50">
            <div className="h3 fw-bold mb-0" style={{ color: '#F9C36A' }}>
              {resolved.length}
            </div>
            <div className="small text-uppercase fw-bold" style={{ fontSize: '0.7rem' }}>
              Fixed
            </div>
          </div>
        </div>

        {/* Before / After Cards Gallery */}
        {isLoading ? (
          <p className="text-secondary small text-center py-5">Loading your finished repairs...</p>
        ) : resolved.length === 0 ? (
          <div className="card fmr-card shadow-sm p-5 text-center">
            <FontAwesomeIcon
              icon={faCheckCircle}
              className="fs-1 text-secondary mb-2"
              aria-hidden="true"
            />
            <h5 className="fw-bold mb-1">You haven&apos;t finished any repairs yet</h5>
            <p className="small text-secondary mb-0">
              Finish a road repair and add an after photo to see your work here.
            </p>
          </div>
        ) : (
          <div className="row g-4">
            {resolved.map((item) => (
              <div key={item.id} className="col-md-6 col-xl-4">
                <div className="card fmr-card shadow-sm h-100 overflow-hidden">
                  {/* Before / After Split Image */}
                  <div className="row g-0" style={{ height: '160px' }}>
                    <div className="col-6 position-relative h-100 border-end">
                      <img
                        src={item.blurredPhotoUrl || item.photoUrl}
                        alt="Before"
                        className="w-100 h-100 object-fit-cover"
                      />
                      <span className="badge bg-dark position-absolute bottom-0 start-0 m-2">
                        BEFORE
                      </span>
                    </div>
                    <div className="col-6 position-relative h-100 bg-light">
                      {item.resolutionPhotoUrl ? (
                        <img
                          src={item.resolutionPhotoUrl}
                          alt="After"
                          className="w-100 h-100 object-fit-cover"
                        />
                      ) : (
                        <div className="w-100 h-100 d-flex flex-column align-items-center justify-content-center text-secondary">
                          <FontAwesomeIcon icon={faImage} className="fs-3 mb-1" />
                          <span style={{ fontSize: '0.7rem' }}>No after photo yet</span>
                        </div>
                      )}
                      <span
                        className="badge position-absolute bottom-0 start-0 m-2"
                        style={{ backgroundColor: '#4B5D2A', color: '#ffffff' }}
                      >
                        AFTER
                      </span>
                    </div>
                  </div>

                  <div className="card-body d-flex flex-column gap-2">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="font-monospace small fw-bold">{item.complaintCode}</span>
                      <span className="badge fmr-badge-olive">{item.status}</span>
                    </div>
                    <div className="small fw-semibold">
                      {item.category} · {item.severity}
                    </div>
                    <div className="small text-secondary text-truncate">{item.address}</div>
                    {item.resolutionRemarks && (
                      <p className="small fst-italic text-secondary border-top pt-2 mb-0">
                        &ldquo;{item.resolutionRemarks}&rdquo;
                      </p>
                    )}
                    <div className="d-flex justify-content-between align-items-center mt-auto pt-2 small text-secondary">
                      {item.citizenRating ? (
                        <span>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <FontAwesomeIcon
                              key={s}
                              icon={faStar}
                              style={{
                                color: s <= (item.citizenRating ?? 0) ? '#F09B54' : '#d1d5db'
                              }}
                            />
                          ))}
                        </span>
                      ) : (
                        <span>Waiting for citizen to confirm</span>
                      )}
                      <span>
                        <FontAwesomeIcon icon={faCalendar} className="me-1" aria-hidden="true" />
                        {item.resolvedAt
                          ? new Date(item.resolvedAt).toLocaleDateString('en-IN')
                          : 'No date yet'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </OfficerShell>
  );
}
