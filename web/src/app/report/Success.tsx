'use client';

import { faCheckCircle, faClock, faPrint, faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import React from 'react';

interface SuccessProps {
  complaint: {
    complaintCode: string;
    slaDeadline?: string;
    status?: string;
  };
  onReset: () => void;
}

export const Success: React.FC<SuccessProps> = ({ complaint, onReset }) => {
  const { complaintCode, slaDeadline, status } = complaint;

  return (
    <div className="card fmr-card shadow-sm text-center p-4">
      <div className="mb-3">
        <FontAwesomeIcon icon={faCheckCircle} size="3x" style={{ color: '#4B5D2A' }} />
      </div>
      <h2 className="h4 fw-bold mb-2" style={{ color: '#2B313B' }}>
        We received your road report
      </h2>
      <p className="small mb-3" style={{ color: '#5C636E' }}>
        We sent your report to the road repair team. Save your tracking code below to check
        progress:
      </p>

      <div
        className="p-3 rounded-3 mb-3 mx-auto"
        style={{ maxWidth: '340px', backgroundColor: '#2B313B', color: '#F9C36A' }}
      >
        <div className="small text-uppercase">Your tracking code</div>
        <div className="h4 fw-bold mb-0 font-monospace">{complaintCode}</div>
      </div>

      {(status || slaDeadline) && (
        <div className="small text-secondary mb-3 d-flex justify-content-center gap-3 flex-wrap">
          {status && (
            <span>
              <strong>Status:</strong> {status}
            </span>
          )}
          {slaDeadline && (
            <span>
              <FontAwesomeIcon icon={faClock} className="me-1" aria-hidden="true" />
              <strong>Target fix date:</strong> {new Date(slaDeadline).toLocaleString('en-IN')}
            </span>
          )}
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-center gap-2">
        <Link href={`/track/${complaintCode}`} className="btn fmr-btn-olive fw-semibold">
          <FontAwesomeIcon icon={faSearch} className="me-2" aria-hidden="true" />
          Track repair progress
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn btn-outline-dark fw-semibold"
        >
          <FontAwesomeIcon icon={faPrint} className="me-2" aria-hidden="true" />
          Print confirmation
        </button>
        <button type="button" onClick={onReset} className="btn btn-outline-dark">
          Report another road problem
        </button>
      </div>
    </div>
  );
};
