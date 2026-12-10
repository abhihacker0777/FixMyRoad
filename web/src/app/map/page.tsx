'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomSelect } from '@/components/CustomSelect';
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
  const { t } = useTranslation();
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
              {t('map_title')}
            </h1>
            <p className="small mb-0" style={{ color: 'var(--fmr-slate)' }}>
              {t('map_sub')}
            </p>
          </div>
          <Link href="/" className="btn btn-outline-dark btn-sm">
            {t('back_to_portal')}
          </Link>
        </div>

        <div className="card fmr-card shadow-sm mb-4">
          <div className="card-body p-4">
            <label className="form-label fw-semibold" htmlFor="stateFilter">
              Filter by State or Union Territory
            </label>
            <div style={{ maxWidth: 320 }}>
              <CustomSelect
                id="stateFilter"
                ariaLabel="Filter by State or Union Territory"
                value={selectedState}
                onChange={setSelectedState}
                options={[
                  { value: 'ALL', label: 'All States & UTs' },
                  ...states.map((s) => ({ value: s, label: s }))
                ]}
              />
            </div>
          </div>
        </div>

        <div className="card fmr-card shadow-sm">
          <div className="card-header fmr-card-header fw-semibold small">
            Open Road Reports by District
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="fmr-table-head">
                <tr>
                  <th scope="col">State</th>
                  <th scope="col">District</th>
                  <th scope="col">Total</th>
                  <th scope="col">Critical</th>
                  <th scope="col">High</th>
                  <th scope="col">Medium</th>
                  <th scope="col">Low</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-secondary py-3">
                      No one has reported an open road problem here yet.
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
