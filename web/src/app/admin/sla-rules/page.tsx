'use client';

import { faSliders } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { AdminShell } from '@/shells/AdminShell';

interface SlaRuleRow {
  id: string;
  roadCategory: string;
  severity: string;
  resolutionHours: number;
  warningHours: number;
}

const CHARTER_MATRIX = [
  {
    road: 'National Highway (NHAI)',
    critical: '12 Hours',
    high: '24 Hours',
    medium: '48 Hours',
    low: '72 Hours',
    nodal: 'Project Director (NHAI)'
  },
  {
    road: 'State Highway (PWD)',
    critical: '24 Hours',
    high: '48 Hours',
    medium: '72 Hours',
    low: '96 Hours',
    nodal: 'Executive Engineer (PWD)'
  },
  {
    road: 'Major Arterial Road',
    critical: '24 Hours',
    high: '48 Hours',
    medium: '72 Hours',
    low: '96 Hours',
    nodal: 'Assistant Executive Engineer'
  },
  {
    road: 'Residential / Ward Street',
    critical: '48 Hours',
    high: '72 Hours',
    medium: '120 Hours',
    low: '168 Hours',
    nodal: 'Ward Junior Engineer'
  }
];

const ESCALATION_HIERARCHY = [
  {
    level: 0,
    title: 'Junior Engineer (Civil) / Ward Field Officer',
    action: 'Checks the report and assigns a repair crew within 4 hours.'
  },
  {
    level: 1,
    title: 'Assistant Executive Engineer (Sub-Division)',
    action: 'Takes over if the local officer misses the repair deadline.'
  },
  {
    level: 2,
    title: 'Superintending Engineer (Circle/District)',
    action: 'Takes over after a second missed deadline and warns the field team.'
  },
  {
    level: 3,
    title: 'Chief Engineer / Municipal Commissioner',
    action: 'Final step. State leaders review the delay and log it for public record.'
  }
];

export default function AdminSlaRulesPage() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [resHours, setResHours] = useState(48);
  const [warnHours, setWarnHours] = useState(8);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-sla-rules'],
    queryFn: async () => {
      const res = await fetch('/api/sla-rules');
      if (!res.ok) return { rules: [] };
      return (await res.json()) as { rules: SlaRuleRow[] };
    }
  });

  const saveRule = useMutation({
    mutationFn: async (payload: { id: string; resolutionHours: number; warningHours: number }) => {
      const res = await fetch('/api/sla-rules', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Could not save this deadline rule. Please try again.');
    },
    onSuccess: () => {
      setEditingId(null);
      void queryClient.invalidateQueries({ queryKey: ['admin-sla-rules'] });
    }
  });

  const rules = data?.rules ?? [];

  return (
    <AdminShell>
      <div className="container py-4" style={{ maxWidth: '1040px' }}>
        <div className="mb-4">
          <div
            className="small text-uppercase fw-bold mb-1"
            style={{ color: 'var(--fmr-ochre-text)' }}
          >
            <FontAwesomeIcon icon={faSliders} className="me-2" aria-hidden="true" />
            Repair Deadline Rules
          </div>
          <h1 className="h2 fw-bold mb-1" style={{ color: '#2B313B' }}>
            Repair Deadlines &amp; Escalation Steps
          </h1>
          <p className="small text-secondary mb-0">
            Official time limits for fixing roads under the Public Services Guarantee Act.
          </p>
        </div>

        {/* Turnaround Deadlines by Road Class & Severity */}
        <div className="card fmr-card shadow-sm mb-4">
          <div className="card-header fmr-card-header fw-bold small">
            Repair Deadlines by Road Type and Urgency
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="fmr-table-head">
                <tr>
                  <th scope="col">Road Type</th>
                  <th scope="col">Critical</th>
                  <th scope="col">High</th>
                  <th scope="col">Medium</th>
                  <th scope="col">Low</th>
                  <th scope="col">First Officer in Charge</th>
                </tr>
              </thead>
              <tbody>
                {CHARTER_MATRIX.map((r) => (
                  <tr key={r.road}>
                    <td className="fw-bold">{r.road}</td>
                    <td className="fw-bold text-danger">{r.critical}</td>
                    <td className="fw-bold" style={{ color: 'var(--fmr-amber-text)' }}>
                      {r.high}
                    </td>
                    <td className="fw-bold" style={{ color: '#5E7186' }}>
                      {r.medium}
                    </td>
                    <td className="text-secondary">{r.low}</td>
                    <td>{r.nodal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Automated 4-Tier Escalation Hierarchy */}
        <div className="card fmr-card shadow-sm mb-4">
          <div className="card-header fmr-card-header fw-bold small">
            What Happens When a Deadline Is Missed (4 Steps)
          </div>
          <div className="card-body d-flex flex-column gap-3">
            {ESCALATION_HIERARCHY.map((h) => (
              <div
                key={h.level}
                className="d-flex align-items-start gap-3 p-3 rounded-3 border bg-light small"
              >
                <span
                  className="rounded-circle fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0 text-white"
                  style={{ width: '32px', height: '32px', backgroundColor: '#2B313B' }}
                >
                  L{h.level}
                </span>
                <div>
                  <div className="fw-bold" style={{ color: '#2B313B' }}>
                    {h.title}
                  </div>
                  <div className="text-secondary">{h.action}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Configurable Database SLA Rules */}
        <div className="card fmr-card shadow-sm">
          <div className="card-header fmr-card-header fw-semibold small">
            Custom Repair Deadlines ({rules.length})
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="fmr-table-head">
                <tr>
                  <th scope="col">Road Type</th>
                  <th scope="col">Urgency</th>
                  <th scope="col">Fix Within (Hours)</th>
                  <th scope="col">Warning Time (Hours)</th>
                  <th scope="col">Edit</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="text-secondary py-3">
                      Loading deadline rules...
                    </td>
                  </tr>
                ) : rules.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-secondary py-3">
                      No deadline rules are set up yet.
                    </td>
                  </tr>
                ) : (
                  rules.map((r) => (
                    <tr key={r.id}>
                      <td className="fw-semibold">{r.roadCategory}</td>
                      <td>
                        <span className="badge fmr-badge-amber">{r.severity}</span>
                      </td>
                      <td>
                        {editingId === r.id ? (
                          <input
                            type="number"
                            min={1}
                            max={720}
                            className="form-control form-control-sm"
                            style={{ width: '90px' }}
                            value={resHours}
                            onChange={(e) => setResHours(Number(e.target.value))}
                          />
                        ) : (
                          `${r.resolutionHours} Hours`
                        )}
                      </td>
                      <td>
                        {editingId === r.id ? (
                          <input
                            type="number"
                            min={1}
                            max={720}
                            className="form-control form-control-sm"
                            style={{ width: '90px' }}
                            value={warnHours}
                            onChange={(e) => setWarnHours(Number(e.target.value))}
                          />
                        ) : (
                          `${r.warningHours} Hours`
                        )}
                      </td>
                      <td>
                        {editingId === r.id ? (
                          <div className="d-flex gap-1">
                            <button
                              type="button"
                              className="btn btn-sm fmr-btn-olive"
                              onClick={() =>
                                saveRule.mutate({
                                  id: r.id,
                                  resolutionHours: resHours,
                                  warningHours: warnHours
                                })
                              }
                            >
                              Save Rule
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-secondary"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel Editing
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => {
                              setEditingId(r.id);
                              setResHours(r.resolutionHours);
                              setWarnHours(r.warningHours);
                            }}
                          >
                            Edit Rule
                          </button>
                        )}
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
