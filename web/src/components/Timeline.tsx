'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faCheckCircle,
  faClock,
  faFileCircleCheck
} from '@fortawesome/free-solid-svg-icons';
import React from 'react';

interface AuditLogItem {
  id: string;
  action: string;
  actorType: string;
  actorId?: string | null;
  details?: string | null;
  timestamp: string | Date;
}

export const Timeline: React.FC<{ logs: AuditLogItem[] }> = ({ logs }) => {
  const getIcon = (action: string) => {
    if (action.includes('CREATED')) return faClock;
    if (action.includes('ESCALATED')) return faArrowUpRightFromSquare;
    if (action.includes('RESOLVED') || action.includes('VERIFIED')) return faCheckCircle;
    return faFileCircleCheck;
  };

  const getLabel = (action: string) => {
    if (action === 'CREATED') return 'Complaint Filed by Citizen';
    if (action.includes('ESCALATED_LEVEL_1'))
      return 'Auto-Escalated to Assistant Executive Engineer (AEE)';
    if (action.includes('ESCALATED_LEVEL_2'))
      return 'Auto-Escalated to Superintending Engineer (SE)';
    if (action.includes('ESCALATED_LEVEL_3'))
      return 'Auto-Escalated to Chief Engineer / Commissioner';
    if (action === 'STATUS_IN_PROGRESS') return 'Work Order Dispatched & Repair In Progress';
    if (action === 'STATUS_RESOLVED') return 'Repair Work Completed with Evidence';
    if (action === 'CITIZEN_VERIFIED') return 'Citizen Confirmed Resolution';
    if (action === 'CITIZEN_REOPENED') return 'Citizen Reopened Complaint';
    return action.replace(/_/g, ' ');
  };

  return (
    <ul className="list-group list-group-flush">
      {logs.map((log, idx) => {
        let details: { remarks?: string; reason?: string; rating?: number } = {};
        try {
          details = log.details ? (JSON.parse(log.details) as typeof details) : {};
        } catch {
          /* ignore non-JSON details */
        }

        return (
          <li key={log.id || idx} className="list-group-item px-0 py-3">
            <div className="d-flex justify-content-between align-items-start gap-2">
              <div className="d-flex gap-2">
                <FontAwesomeIcon
                  icon={getIcon(log.action)}
                  className="mt-1"
                  style={{ color: '#4B5D2A' }}
                  aria-hidden="true"
                />
                <div>
                  <div className="fw-bold small" style={{ color: '#2B313B' }}>
                    {getLabel(log.action)}
                  </div>
                  {details.remarks && (
                    <div className="small fst-italic" style={{ color: '#5C636E' }}>
                      &ldquo;{details.remarks}&rdquo;
                    </div>
                  )}
                  {details.reason && (
                    <div className="small fw-semibold" style={{ color: '#D99B4E' }}>
                      Reason: {details.reason}
                    </div>
                  )}
                  {details.rating && (
                    <div className="small fw-bold" style={{ color: '#F09B54' }}>
                      Rating: {details.rating}/5
                    </div>
                  )}
                  <span className="small" style={{ color: '#5E7186' }}>
                    Actor: {log.actorType} {log.actorId ? `(${log.actorId})` : ''}
                  </span>
                </div>
              </div>
              <span className="small text-nowrap" style={{ color: '#5C636E' }}>
                {new Date(log.timestamp).toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
};
