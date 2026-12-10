'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldHalved, faWifi } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useOnline } from '../hooks/useOnline';
import { FontSizeAdjuster } from './FontSizeAdjuster';
import { LanguageToggle } from './LanguageToggle';
import { TricolorBar } from './TricolorBar';

export const GovtHeader: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isOnline = useOnline();

  return (
    <header className="bg-white border-bottom sticky-top shadow-sm">
      <TricolorBar />

      <div className="fmr-utility-bar py-1 px-3 small">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-2">
            <span className="fw-semibold">{t('govt_of_india')}</span>
            <span className="opacity-50">|</span>
            <span className="d-none d-sm-inline opacity-75">
              Ministry of Road Transport &amp; Highways Partner
            </span>
          </div>

          <div className="d-flex align-items-center gap-2">
            {!isOnline && (
              <span className="badge fmr-badge-amber">
                <FontAwesomeIcon icon={faWifi} className="me-1" aria-hidden="true" />
                2G Offline Mode
              </span>
            )}
            <FontSizeAdjuster />
            <LanguageToggle />
          </div>
        </div>
      </div>

      <div className="container py-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <Link href="/" className="d-flex align-items-center gap-3 text-decoration-none">
          <img
            src="/emblem.svg"
            alt="National Emblem of India"
            width={48}
            height={48}
            fetchPriority="high"
          />
          <div>
            <div className="d-flex align-items-center gap-2">
              <span className="h4 fw-bold mb-0" style={{ color: '#2B313B' }}>
                FixMyRoad <span style={{ color: '#D99B4E' }}>| सड़क प्रहरी</span>
              </span>
              <span className="badge fmr-badge-amber fw-bold">Govt SLA</span>
            </div>
            <p className="small mb-0" style={{ color: '#5C636E' }}>
              {i18n.language.startsWith('hi')
                ? 'केंद्रीकृत लोक शिकायत एवं निगरानी प्रणाली'
                : 'Centralized Public Grievance Redress & Monitoring System'}
            </p>
          </div>
        </Link>

        <div className="d-none d-md-flex align-items-center gap-4 text-end small">
          <div className="border-end pe-3" style={{ borderColor: '#9E9991' }}>
            <span className="d-block text-uppercase" style={{ color: '#5C636E', fontSize: 11 }}>
              Toll Free Helpline
            </span>
            <strong style={{ color: '#2B313B' }}>1033 (NHAI) / 1913 (MCD)</strong>
          </div>
          <span className="badge fmr-badge-olive px-3 py-2">
            <FontAwesomeIcon icon={faShieldHalved} className="me-1" aria-hidden="true" />
            24x7 SLA Active
          </span>
        </div>
      </div>
    </header>
  );
};
