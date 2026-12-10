'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock, faExclamationTriangle, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import React from 'react';
import { useSlaCountdown } from '../hooks/useSlaCountdown';

interface SlaCountdownProps {
  deadline: string | Date;
  status: string;
}

export const SlaCountdown: React.FC<SlaCountdownProps> = ({ deadline, status }) => {
  const { formatted, isBreached, isWarning } = useSlaCountdown(deadline);

  if (status === 'RESOLVED' || status === 'VERIFIED') {
    return (
      <div
        className="rounded p-3 small fw-bold d-flex align-items-center gap-2"
        style={{ backgroundColor: '#4B5D2A', color: '#ffffff' }}
      >
        <FontAwesomeIcon icon={faShieldHalved} aria-hidden="true" />
        <span>SLA Satisfied: Resolved within statutory deadline</span>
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
          <span>SLA Breached &amp; Escalated to Higher Authority</span>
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
          SLA Countdown (समय सीमा)
        </span>
        {isWarning && <span className="badge fmr-badge-amber">Urgent (&lt; 6h)</span>}
      </div>
      <div className="fs-4 fw-bold font-monospace mt-1">{formatted}</div>
      <div className="small mt-1" style={{ color: '#5C636E' }}>
        Target resolution before automatic escalation to Executive Engineer.
      </div>
    </div>
  );
};
