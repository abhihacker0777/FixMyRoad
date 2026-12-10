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
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/Reveal';
import { CitizenShell } from '@/shells/CitizenShell';

const FeatureCarousel = dynamic(
  () => import('@/components/FeatureCarousel').then((m) => m.FeatureCarousel),
  {
    loading: () => (
      <div className="card fmr-card p-4" style={{ minHeight: '160px' }}>
        Loading highlights…
      </div>
    )
  }
);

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

  const slaRows = [
    [t('severity_critical'), t('cat_cave_in'), '24 Hours', '#F09B54', '#2B313B'],
    [t('severity_high'), t('cat_pothole'), '48 Hours', '#F9C36A', '#2B313B'],
    [t('severity_medium'), t('cat_broken_surface'), '72 Hours', '#5E7186', '#FFFFFF'],
    [t('severity_low'), t('cat_crack'), '120 Hours', '#4B5D2A', '#FFFFFF']
  ] as const;

  return (
    <CitizenShell>
      <section className="fmr-hero py-5">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <Reveal>
                <span className="badge fmr-badge-amber fw-bold mb-3">
                  {t('govt_of_india')} • {t('hero_eyebrow')}
                </span>
                <h1 className="display-5 fw-bold mb-3">{t('hero_title')}</h1>
                <p className="lead mb-4" style={{ color: '#F9C36A' }}>
                  {t('hero_subtitle')}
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
              <Image
                src="/nhailogo.png"
                alt="National Highways Authority of India"
                width={420}
                height={280}
                priority
                sizes="(max-width: 991px) 100vw, 420px"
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
              t('kpi_filed'),
              metrics?.total ?? 0,
              t('kpi_filed_sub'),
              faExclamationTriangle,
              '#2B313B'
            ],
            [
              t('kpi_resolved'),
              metrics?.resolved ?? 0,
              t('kpi_resolved_sub'),
              faCheckCircle,
              '#4B5D2A'
            ],
            [
              t('kpi_rate'),
              `${metrics?.slaCompliancePercent ?? 100}%`,
              t('kpi_rate_sub'),
              faArrowTrendUp,
              '#5E7186'
            ],
            [
              t('kpi_critical'),
              metrics?.critical ?? 0,
              t('kpi_critical_sub'),
              faShieldHalved,
              'var(--fmr-amber-text)'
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
              t('quick_report_desc'),
              '/report'
            ],
            [faSearch, '#5E7186', t('track_status'), t('quick_track_desc'), '/track'],
            [faMapLocationDot, '#4B5D2A', t('public_map'), t('quick_map_desc'), '/map'],
            [faShieldHalved, '#D99B4E', t('about'), t('quick_about_desc'), '/about']
          ].map(([icon, color, title, desc, href]) => (
            <div key={String(href)} className="col-sm-6 col-lg-3">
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
              <div className="card-header fmr-card-header fw-bold">{t('sla_matrix_title')}</div>
              <div
                className="table-responsive"
                tabIndex={0}
                role="region"
                aria-label={t('sla_matrix_title')}
              >
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="fmr-table-head">
                    <tr>
                      <th scope="col">{t('col_priority')}</th>
                      <th scope="col">{t('col_hazard_category')}</th>
                      <th scope="col">{t('col_resolution_sla')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slaRows.map(([lvl, cat, sla, bg, fg]) => (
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

        {/* Emergency Helpline, How It Works & Leaderboard Grid */}
        <div className="row g-4 mt-2">
          <div className="col-lg-4">
            <div className="card fmr-card shadow-sm h-100">
              <div className="card-header fmr-card-header fw-bold">{t('helplines_title')}</div>
              <div className="card-body small d-flex flex-column gap-2">
                <p className="text-secondary mb-2">{t('helplines_intro')}</p>
                <div className="d-flex justify-content-between py-2 border-bottom fw-semibold">
                  <span>{t('helpline_nhai')}</span>
                  <span className="fw-bold" style={{ color: '#2B313B' }}>
                    1033
                  </span>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom fw-semibold">
                  <span>{t('helpline_disaster')}</span>
                  <span className="fw-bold" style={{ color: '#2B313B' }}>
                    1077
                  </span>
                </div>
                <div className="d-flex justify-content-between py-2 fw-semibold">
                  <span>{t('helpline_mcd')}</span>
                  <span className="fw-bold" style={{ color: '#2B313B' }}>
                    1913
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card fmr-card shadow-sm h-100">
              <div className="card-header fmr-card-header fw-bold">{t('how_it_works_title')}</div>
              <div className="card-body small">
                <ol className="ps-3 mb-0 d-flex flex-column gap-2 text-secondary">
                  <li>{t('how_step_1')}</li>
                  <li>{t('how_step_2')}</li>
                  <li>{t('how_step_3')}</li>
                  <li>{t('how_step_4')}</li>
                </ol>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card fmr-card shadow-sm h-100">
              <div className="card-header fmr-card-header fw-bold">
                {t('public_accountability')}
              </div>
              <div className="card-body d-flex flex-column justify-content-between small">
                <div>
                  <h3 className="h6 fw-bold mb-2" style={{ color: '#2B313B' }}>
                    {t('leaderboard_title')}
                  </h3>
                  <p className="text-secondary mb-3">{t('leaderboard_desc')}</p>
                </div>
                <Link href="/admin/leaderboard" className="btn fmr-btn-olive fw-semibold w-100">
                  {t('view_rankings')}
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
