'use client';

import React from 'react';

export const LoadingGovt: React.FC<{ message?: string }> = ({
  message = 'Processing Government Grievance Data...'
}) => (
  <div className="text-center py-5">
    <div className="spinner-border mb-3" style={{ color: '#4B5D2A' }} role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
    <p className="fw-bold small mb-1" style={{ color: '#2B313B' }}>
      {message}
    </p>
    <span className="small" style={{ color: '#5C636E' }}>
      Verifying SLA and Department Security Protocols
    </span>
  </div>
);
