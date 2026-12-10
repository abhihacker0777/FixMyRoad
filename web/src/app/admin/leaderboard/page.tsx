'use client';

import { faArrowTrendUp, faAward, faMedal, faTrophy } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { AdminShell } from '@/shells/AdminShell';

interface AgencyStanding {
  id: string;
  code: string;
  department: string;
  nameHi?: string;
  type?: string;
  total: number;
  resolved: number;
  breached: number;
  compliancePercent: number;
  score: number;
  badge: string;
}

export default function AdminLeaderboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-leaderboard-full'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/leaderboard');
      if (!res.ok) return { leaderboard: [] };
      return (await res.json()) as { leaderboard: AgencyStanding[] };
    }
  });

  const agencies = data?.leaderboard ?? [];
  const medals = [
    { icon: faTrophy, rank: '1st Rank', accent: '#F9C36A' },
    { icon: faMedal, rank: '2nd Rank', accent: '#9E9991' },
    { icon: faAward, rank: '3rd Rank', accent: '#D99B4E' }
  ];

  return (
    <AdminShell>
      <div className="container py-4">
        <div
          className="rounded-3 p-4 mb-4 text-white"
          style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
        >
          <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
            <FontAwesomeIcon icon={faTrophy} className="me-1" aria-hidden="true" />
            Agency Performance
          </div>
          <h1 className="h3 fw-bold mb-1">Road Agency Rankings</h1>
          <p className="small mb-0 text-light">
            See which road teams fix problems on time and finish verified repairs.
          </p>
        </div>

        {/* Podium Cards */}
        <div className="row g-3 mb-4">
          {agencies.slice(0, 3).map((agency, idx) => {
            const m = medals[idx] ?? medals[2]!;
            return (
              <div key={agency.id ?? agency.code} className="col-md-4">
                <div className="card fmr-card shadow-sm h-100">
                  <div className="card-body d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="small fw-bold text-uppercase text-secondary">
                          {m.rank.replace('Rank', 'Place')}
                        </span>
                        <FontAwesomeIcon
                          icon={m.icon}
                          className="fs-4"
                          style={{ color: m.accent }}
                          aria-hidden="true"
                        />
                      </div>
                      <h5 className="fw-bold mb-0">{agency.department}</h5>
                      {agency.nameHi && <div className="small text-secondary">{agency.nameHi}</div>}
                    </div>
                    <div className="mt-4 pt-3 border-top">
                      <div className="d-flex justify-content-between align-items-baseline mb-1">
                        <span className="small text-secondary fw-bold">On-Time Score</span>
                        <span className="h4 fw-bold mb-0">{agency.score}/100</span>
                      </div>
                      <div className="progress mb-2" style={{ height: '8px' }}>
                        <div
                          className="progress-bar fmr-progress-bar"
                          style={{ width: `${Math.min(agency.score, 100)}%` }}
                        />
                      </div>
                      <div className="d-flex justify-content-between align-items-center small">
                        <span className="text-secondary">
                          {agency.resolved} of {agency.total} fixed
                        </span>
                        <span className="badge fmr-badge-amber">{agency.badge}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Full Standings Table */}
        <div className="card fmr-card shadow-sm">
          <div className="card-header fmr-card-header fw-semibold small">
            <FontAwesomeIcon
              icon={faArrowTrendUp}
              className="me-2"
              style={{ color: '#F9C36A' }}
              aria-hidden="true"
            />
            All Road Teams Ranked
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="fmr-table-head">
                <tr>
                  <th scope="col">Rank</th>
                  <th scope="col">Road Team</th>
                  <th scope="col">Team Type</th>
                  <th scope="col" className="text-center">
                    Total Reports
                  </th>
                  <th scope="col" className="text-center">
                    Fixed
                  </th>
                  <th scope="col" className="text-center">
                    Missed Deadline
                  </th>
                  <th scope="col" className="text-end">
                    On-Time Score
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-secondary">
                      Loading agency rankings...
                    </td>
                  </tr>
                ) : agencies.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-secondary">
                      No road teams have reports yet.
                    </td>
                  </tr>
                ) : (
                  agencies.map((agency, idx) => (
                    <tr key={agency.id ?? agency.code}>
                      <td className="fw-bold">#{idx + 1}</td>
                      <td>
                        <div className="fw-bold">{agency.department}</div>
                        <div
                          className="text-secondary font-monospace"
                          style={{ fontSize: '0.75rem' }}
                        >
                          {agency.code}
                        </div>
                      </td>
                      <td>{agency.type ?? 'City Council'}</td>
                      <td className="text-center fw-bold">{agency.total}</td>
                      <td className="text-center fw-bold" style={{ color: '#4B5D2A' }}>
                        {agency.resolved}
                      </td>
                      <td className="text-center fw-bold text-danger">{agency.breached}</td>
                      <td className="text-end">
                        <span className="badge fmr-badge-steel">{agency.score} / 100</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
