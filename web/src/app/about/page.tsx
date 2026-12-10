'use client';

import { faAward, faLock, faMobileScreen, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import React from 'react';
import { CitizenShell } from '@/shells/CitizenShell';

const CHARTER_CARDS = [
  {
    icon: faMobileScreen,
    accent: '#F09B54',
    title: '₹5,000 Phone & 2G Ready',
    body: 'Client-side HTML5 canvas compression compresses multi-megapixel camera photos down to <100 KB before upload. In offline zones, grievances are stored in browser IndexedDB and sync automatically upon network recovery.'
  },
  {
    icon: faLock,
    accent: '#2B313B',
    title: 'Automated Privacy Redaction',
    body: 'All submitted grievance photos pass through an OpenCV neural blur pipeline. Bystander faces and vehicle registration plates are irreversibly blurred before public publishing.'
  },
  {
    icon: faShieldHalved,
    accent: '#4B5D2A',
    title: 'Binding SLA Timers',
    body: 'Grievances are tracked against enforceable countdown timers. If an authority does not repair the pothole within the allotted time (24h to 120h), the complaint automatically escalates to senior officers.'
  },
  {
    icon: faAward,
    accent: '#D99B4E',
    title: 'RTI Act Compliance',
    body: 'Every status change, engineer dispatch, and escalation is committed to an immutable audit ledger under Section 4(1)(b) of the Right to Information Act, 2005.'
  }
];

export default function AboutPage() {
  return (
    <CitizenShell>
      <div className="container py-5" style={{ maxWidth: '960px' }}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <div className="small fw-bold text-uppercase mb-1" style={{ color: '#D99B4E' }}>
              Statutory Framework &amp; Technology
            </div>
            <h1 className="h2 fw-bold mb-1" style={{ color: '#2B313B' }}>
              About FixMyRoad (सड़क प्रहरी)
            </h1>
            <p className="small text-secondary mb-0">
              A web-first statutory grievance redressal and SLA enforcement platform built for
              Indian smartphones and low-bandwidth networks with zero app downloads required.
            </p>
          </div>
          <Link href="/" className="btn btn-outline-dark btn-sm">
            Back to Portal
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
