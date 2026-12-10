'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faArrowTrendUp,
  faCheckCircle,
  faExclamationTriangle,
  faMapLocationDot,
  faSearch,
  faShieldHalved
} from '@fortawesome/free-solid-svg-icons';
import { useQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/Reveal';
import { CitizenShell } from '@/shells/CitizenShell';

const FeatureCarousel = dynamic(
  () => import('@/components/FeatureCarousel').then((m) => m.FeatureCarousel),
  { loading: () => <div className="card fmr-card p-4">Loading highlights…</div> }
);

const SLA_ROWS = [
  ['CRITICAL', 'Cave-in / Major Collapse', '24 Hours', '#F09B54', '#2B313B'],
  ['HIGH', 'Deep Pothole / Waterlogging', '48 Hours', '#F9C36A', '#2B313B'],
  ['MEDIUM', 'Broken Surface / Shoulder Damage', '72 Hours', '#5E7186', '#FFFFFF'],
  ['LOW', 'Minor Road Crack / Marking', '120 Hours', '#4B5D2A', '#FFFFFF']
] as const;

export default function HomePage() {
  const { t } = useTranslation();
  const { data: metrics } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/metrics');
      return (await res.json()) as {
        total: number;
        resolved: number;
        critical: number;
        slaCompliancePercent: number;
      };
    }
  });

  return (
    <CitizenShell>
      <section className="fmr-hero py-5">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <Reveal>
                <span className="badge fmr-badge-amber fw-bold mb-3">
                  {t('govt_of_india')} • Statutory Road SLA Portal
                </span>
                <h1 className="display-5 fw-bold mb-3">
                  Report a road hazard. Track the statutory fix.
                </h1>
                <p className="lead mb-4" style={{ color: '#F9C36A' }}>
                  Submit geotagged road-damage grievances directly to responsible civic and highway
                  authorities with binding SLA deadlines and automatic escalation.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <Link href="/report" className="btn btn-lg fmr-btn-gold fw-semibold">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="me-2"
                      aria-hidden="true"
                    />
                    {t('report_problem')}
                    <FontAwesomeIcon icon={faArrowRight} className="ms-2" aria-hidden="true" />
                  </Link>
                  <Link href="/track" className="btn btn-lg fmr-btn-olive fw-semibold">
                    <FontAwesomeIcon icon={faSearch} className="me-2" aria-hidden="true" />
                    {t('track_status')}
                  </Link>
                </div>
              </Reveal>
            </div>
            <div className="col-lg-5 text-center">
              <img
                src="/nhailogo.png"
                alt="National Highways Authority of India"
                width={420}
                height={280}
                fetchPriority="high"
                className="img-fluid rounded-3 shadow-sm border"
                style={{ borderColor: '#D99B4E', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container py-4">
        <div className="row g-3">
          {[
            [
              'Complaints Filed',
              metrics?.total ?? 0,
              'Logged in national registry',
              faExclamationTriangle,
              '#2B313B'
            ],
            [
              'Resolved On-Time',
              metrics?.resolved ?? 0,
              'Verified by citizen photos',
              faCheckCircle,
              '#4B5D2A'
            ],
            [
              'SLA Success Rate',
              `${metrics?.slaCompliancePercent ?? 100}%`,
              'Compliance with citizen charter',
              faArrowTrendUp,
              '#5E7186'
            ],
            [
              'Critical Hazards',
              metrics?.critical ?? 0,
              '24-hour priority dispatch',
              faShieldHalved,
              '#F09B54'
            ]
          ].map(([label, val, sub, icon, color]) => (
            <div key={String(label)} className="col-6 col-lg-3">
              <div className="card fmr-card shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="small text-uppercase fw-semibold" style={{ color: '#5C636E' }}>
                      {String(label)}
                    </span>
                    <FontAwesomeIcon
                      icon={icon as typeof faSearch}
                      style={{ color: String(color) }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="display-6 fw-bold mt-1" style={{ color: String(color) }}>
                    {String(val)}
                  </div>
                  <div className="text-secondary mt-1" style={{ fontSize: '0.75rem' }}>
                    {String(sub)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-4">
        <div className="row g-3 mb-4">
          {[
            [
              faExclamationTriangle,
              '#F09B54',
              t('report_problem'),
              'Submit photo, GPS coordinates, and hazard category.',
              '/report'
            ],
            [
              faSearch,
              '#5E7186',
              t('track_status'),
              'Check grievance progress and SLA deadline.',
              '/track'
            ],
            [
              faMapLocationDot,
              '#4B5D2A',
              t('public_map'),
              'View district-wise active hazard summary.',
              '/map'
            ],
            [
              faShieldHalved,
              '#D99B4E',
              t('about'),
              'Read the Citizen Charter and SLA matrix.',
              '/about'
            ]
          ].map(([icon, color, title, desc, href]) => (
            <div key={String(title)} className="col-sm-6 col-lg-3">
              <Link
                href={String(href)}
                className="card fmr-card shadow-sm h-100 text-decoration-none"
              >
                <div className="card-body">
                  <FontAwesomeIcon
                    icon={icon as typeof faSearch}
                    size="2x"
                    className="mb-2"
                    style={{ color: String(color) }}
                    aria-hidden="true"
                  />
                  <h2 className="h6 fw-bold mb-1" style={{ color: '#2B313B' }}>
                    {String(title)}
                  </h2>
                  <p className="small mb-0" style={{ color: '#5C636E' }}>
                    {String(desc)}
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </div>

        <div className="row g-4 align-items-stretch">
          <div className="col-lg-7">
            <div className="card fmr-card shadow-sm h-100">
              <div className="card-header fmr-card-header fw-bold">
                Statutory Citizen Charter SLA Matrix
              </div>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="fmr-table-head">
                    <tr>
                      <th>Priority</th>
                      <th>Hazard Category</th>
                      <th>Resolution SLA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SLA_ROWS.map(([lvl, cat, sla, bg, fg]) => (
                      <tr key={lvl}>
                        <td>
                          <span className="badge" style={{ backgroundColor: bg, color: fg }}>
                            {lvl}
                          </span>
                        </td>
                        <td>{cat}</td>
                        <td className="fw-semibold">{sla}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <FeatureCarousel />
          </div>
        </div>

        {/* Emergency Helpline, How It Works & Leaderboard Grid (from original Home.tsx) */}
        <div className="row g-4 mt-2">
          <div className="col-lg-4">
            <div className="card fmr-card shadow-sm h-100">
              <div className="card-header fmr-card-header fw-bold">Immediate Phone Helplines</div>
              <div className="card-body small d-flex flex-column gap-2">
                <p className="text-secondary mb-2">
                  For accidents, major cave-ins, or immediate road blockage, call national emergency
                  response:
                </p>
                <div className="d-flex justify-content-between py-2 border-bottom fw-semibold">
                  <span>National Highway Patrol (NHAI)</span>
                  <span className="fw-bold" style={{ color: '#2B313B' }}>
                    1033
                  </span>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom fw-semibold">
                  <span>Municipal Disaster Cell</span>
                  <span className="fw-bold" style={{ color: '#2B313B' }}>
                    1077
                  </span>
                </div>
                <div className="d-flex justify-content-between py-2 fw-semibold">
                  <span>Municipal Corporation Toll Free</span>
                  <span className="fw-bold" style={{ color: '#2B313B' }}>
                    1913
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card fmr-card shadow-sm h-100">
              <div className="card-header fmr-card-header fw-bold">How FixMyRoad Works</div>
              <div className="card-body small">
                <ol className="ps-3 mb-0 d-flex flex-column gap-2 text-secondary">
                  <li>
                    <strong>Photo &amp; GPS:</strong> Citizen snaps photo; faces &amp; car numbers
                    are automatically blurred.
                  </li>
                  <li>
                    <strong>GIS Routing:</strong> Spatial routing sends complaint to the responsible
                    Ward/NHAI officer.
                  </li>
                  <li>
                    <strong>SLA Clock:</strong> Statutory resolution countdown starts immediately
                    (24h to 120h).
                  </li>
                  <li>
                    <strong>Escalation:</strong> If overdue, it auto-escalates to Executive Engineer
                    &amp; Command HQ.
                  </li>
                </ol>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card fmr-card shadow-sm h-100">
              <div className="card-header fmr-card-header fw-bold">Public Accountability</div>
              <div className="card-body d-flex flex-column justify-content-between small">
                <div>
                  <h3 className="h6 fw-bold mb-2" style={{ color: '#2B313B' }}>
                    Inter-Agency Road Leaderboard
                  </h3>
                  <p className="text-secondary mb-3">
                    Compare MCD, NDMC, Delhi PWD, and NHAI on resolution speed, breach counts, and
                    citizen ratings.
                  </p>
                </div>
                <Link href="/admin/leaderboard" className="btn fmr-btn-olive fw-semibold w-100">
                  View Agency Rankings
                  <FontAwesomeIcon icon={faArrowRight} className="ms-2" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </CitizenShell>
  );
}
