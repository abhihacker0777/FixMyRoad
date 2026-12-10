'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock, faExclamationTriangle, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import React from 'react';
import { useSlaCountdown } from '../hooks/useSlaCountdown';

interface SlaCountdownProps {
  deadline: string | Date;
  status: string;
  compact?: boolean;
}

export const SlaCountdown: React.FC<SlaCountdownProps> = ({
  deadline,
  status,
  compact = false
}) => {
  const { formatted, isBreached, isWarning } = useSlaCountdown(deadline);

  if (compact) {
    if (status === 'RESOLVED' || status === 'VERIFIED') {
      return (
        <span className="badge fmr-badge-olive">
          <FontAwesomeIcon icon={faShieldHalved} className="me-1" aria-hidden="true" />
          Fixed on Time
        </span>
      );
    }
    if (isBreached) {
      return (
        <span className="badge bg-danger text-white">
          <FontAwesomeIcon icon={faExclamationTriangle} className="me-1" aria-hidden="true" />
          {formatted}
        </span>
      );
    }
    return (
      <span className={`badge ${isWarning ? 'fmr-badge-amber' : 'fmr-badge-steel'}`}>
        <FontAwesomeIcon icon={faClock} className="me-1" aria-hidden="true" />
        {formatted}
      </span>
    );
  }

  if (status === 'RESOLVED' || status === 'VERIFIED') {
    return (
      <div
        className="rounded p-3 small fw-bold d-flex align-items-center gap-2"
        style={{ backgroundColor: '#4B5D2A', color: '#ffffff' }}
      >
        <FontAwesomeIcon icon={faShieldHalved} aria-hidden="true" />
        <span>Fixed on Time: You repaired this before the deadline</span>
      </div>
    );
  }

  if (isBreached) {
    return (
      <div
        className="rounded p-3 border"
        style={{ backgroundColor: '#F09B54', color: '#2B313B', borderColor: '#D99B4E' }}
      >
        <div className="fw-bold small text-uppercase d-flex align-items-center gap-2">
          <FontAwesomeIcon icon={faExclamationTriangle} aria-hidden="true" />
          <span>Past Deadline · Sent to Higher Office</span>
        </div>
        <div className="fs-5 fw-bold font-monospace mt-1">{formatted}</div>
      </div>
    );
  }

  return (
    <div
      className="rounded p-3 border"
      style={{
        backgroundColor: isWarning ? '#F9C36A' : '#f8f7f4',
        color: '#2B313B',
        borderColor: '#9E9991'
      }}
    >
      <div className="d-flex justify-content-between align-items-center small fw-bold text-uppercase">
        <span>
          <FontAwesomeIcon icon={faClock} className="me-1" aria-hidden="true" />
          Time Left to Fix (समय सीमा)
        </span>
        {isWarning && <span className="badge fmr-badge-amber">Urgent (Under 6 hrs)</span>}
      </div>
      <div className="fs-4 fw-bold font-monospace mt-1">{formatted}</div>
      <div className="small mt-1" style={{ color: '#5C636E' }}>
        Fix this road before time runs out, or it goes to the Executive Engineer.
      </div>
    </div>
  );
};
