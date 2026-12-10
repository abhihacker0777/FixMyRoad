'use client';

import { faAward, faLock, faMobileScreen, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { CitizenShell } from '@/shells/CitizenShell';

const CHARTER_CARDS = [
  {
    icon: faMobileScreen,
    accent: '#F09B54',
    title: 'Works on ₹5,000 Phones & 2G',
    body: 'We shrink your camera photos to under 100 KB on your phone before uploading. If you lose signal, we save your report on your device and send it automatically when you are back online.'
  },
  {
    icon: faLock,
    accent: '#2B313B',
    title: 'We Blur Faces & Number Plates',
    body: 'Before we post any photo publicly, our system permanently blurs bystander faces and vehicle number plates so everyone stays safe.'
  },
  {
    icon: faShieldHalved,
    accent: '#4B5D2A',
    title: 'Strict Repair Deadlines',
    body: 'Every report gets a strict 24-to-120-hour repair countdown. If the road team misses the deadline, we automatically send your report to senior officers.'
  },
  {
    icon: faAward,
    accent: '#D99B4E',
    title: 'Open to RTI Checks',
    body: 'We save every update, crew visit, and delay in a permanent public log under Section 4(1)(b) of the Right to Information (RTI) Act, 2005.'
  }
];

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <CitizenShell>
      <div className="container py-5" style={{ maxWidth: '960px' }}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <div
              className="small fw-bold text-uppercase mb-1"
              style={{ color: 'var(--fmr-ochre-text)' }}
            >
              {t('about_eyebrow')}
            </div>
            <h1 className="h2 fw-bold mb-1" style={{ color: '#2B313B' }}>
              {t('about_title')}
            </h1>
            <p className="small mb-0" style={{ color: 'var(--fmr-slate)' }}>
              {t('about_sub')}
            </p>
          </div>
          <Link href="/" className="btn btn-outline-dark btn-sm">
            {t('back_to_portal')}
          </Link>
        </div>

        <div className="row g-4">
          {CHARTER_CARDS.map((card) => (
            <div key={card.title} className="col-md-6">
              <div className="card fmr-card shadow-sm h-100">
                <div className="card-header fmr-card-header fw-bold d-flex align-items-center gap-2">
                  <FontAwesomeIcon icon={card.icon} style={{ color: '#F9C36A' }} />
                  <span>{card.title}</span>
                </div>
                <div className="card-body p-4 text-secondary small">{card.body}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CitizenShell>
  );
}
