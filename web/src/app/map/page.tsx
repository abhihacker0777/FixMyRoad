'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useState } from 'react';
import { CitizenShell } from '@/shells/CitizenShell';

type RegionRow = {
  state: string;
  district: string;
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
};

export default function PublicMapSummaryPage() {
  const [selectedState, setSelectedState] = useState('ALL');
  const { data } = useQuery({
    queryKey: ['region-summary'],
    queryFn: async () => {
      const res = await fetch('/api/complaints/summary');
      if (!res.ok) return { regions: [] };
      return (await res.json()) as { regions: RegionRow[] };
    }
  });

  const regions = data?.regions ?? [];
  const states = Array.from(new Set(regions.map((r) => r.state))).sort();
  const filtered =
    selectedState === 'ALL' ? regions : regions.filter((r) => r.state === selectedState);

  return (
    <CitizenShell>
      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="h2 fw-bold mb-1" style={{ color: '#2B313B' }}>
              State &amp; District Hazard Summary
            </h1>
            <p className="text-secondary small mb-0">
              District-level hazard counts. Exact citizen addresses are kept private.
            </p>
          </div>
          <Link href="/" className="btn btn-outline-dark btn-sm">
            Back to Portal
          </Link>
        </div>

        <div className="card fmr-card shadow-sm mb-4">
          <div className="card-body p-4">
            <label className="form-label fw-semibold" htmlFor="stateFilter">
              Filter by State / Union Territory
            </label>
            <select
              id="stateFilter"
              className="form-select"
              style={{ maxWidth: 320 }}
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
            >
              <option value="ALL">All States &amp; UTs</option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card fmr-card shadow-sm">
          <div className="card-header fmr-card-header fw-semibold small">
            District-wise Active Road Grievances
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="fmr-table-head">
                <tr>
                  <th>State</th>
                  <th>District</th>
                  <th>Total</th>
                  <th>Critical</th>
                  <th>High</th>
                  <th>Medium</th>
                  <th>Low</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-secondary py-3">
                      No active road hazards reported.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row) => (
                    <tr key={`${row.state}-${row.district}`}>
                      <td className="fw-semibold">{row.state}</td>
                      <td>{row.district}</td>
                      <td className="fw-bold">{row.total}</td>
                      <td>{row.critical}</td>
                      <td>{row.high}</td>
                      <td>{row.medium}</td>
                      <td>{row.low}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </CitizenShell>
  );
}
