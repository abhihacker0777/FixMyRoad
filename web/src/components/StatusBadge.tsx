'use client';

import React from 'react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const configs: Record<string, { label: string; bg: string; fg: string }> = {
    SUBMITTED: { label: 'Submitted (दर्ज)', bg: '#5E7186', fg: '#ffffff' },
    ASSIGNED: { label: 'Assigned to Ward (आवंटित)', bg: '#D99B4E', fg: '#2B313B' },
    IN_PROGRESS: { label: 'In Progress (प्रगति पर)', bg: '#F9C36A', fg: '#2B313B' },
    RESOLVED: { label: 'Work Completed (समाधान हुआ)', bg: '#4B5D2A', fg: '#ffffff' },
    VERIFIED: { label: 'Citizen Verified (सत्यापित)', bg: '#273318', fg: '#ffffff' },
    REJECTED: { label: 'Closed / Rejected', bg: '#5C636E', fg: '#ffffff' }
  };

  const cfg = configs[status] ?? { label: status, bg: '#9E9991', fg: '#2B313B' };

  return (
    <span
      className="badge rounded-pill px-3 py-1 fw-semibold"
      style={{ backgroundColor: cfg.bg, color: cfg.fg }}
    >
      {cfg.label}
    </span>
  );
};
