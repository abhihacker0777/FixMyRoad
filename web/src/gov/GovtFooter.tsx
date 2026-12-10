'use client';

import Link from 'next/link';
import React from 'react';
import { TricolorBar } from './TricolorBar';

export const GovtFooter: React.FC = () => {
  return (
    <footer className="fmr-footer mt-auto small">
      <TricolorBar />

      <div className="container py-4">
        <div className="row g-4">
          <div className="col-md-4">
            <div className="d-flex align-items-center gap-2 mb-2">
              <img
                src="/emblem.svg"
                alt="Emblem"
                width={32}
                height={32}
                loading="lazy"
                decoding="async"
              />
              <strong className="text-white">FixMyRoad | सड़क प्रहरी</strong>
            </div>
            <p className="mb-2">
              A nationwide statutory civic grievance platform enforcing binding Service Level
              Agreements (SLAs) for pothole remediation, surface repairs, and citizen safety across
              India.
            </p>
            <span className="badge fmr-badge-olive">Realtime SLA Engine Online</span>
          </div>

          <div className="col-md-3">
            <h4 className="h6 text-uppercase text-white fw-bold mb-2">24x7 Emergency Helplines</h4>
            <ul className="list-unstyled mb-0">
              <li>
                <strong className="text-white">1033:</strong> National Highways (NHAI)
              </li>
              <li>
                <strong className="text-white">1913:</strong> Municipal Corporation Toll Free
              </li>
              <li>
                <strong className="text-white">1077:</strong> District Disaster Relief
              </li>
              <li>
                <strong className="text-white">112:</strong> National Emergency Response
              </li>
            </ul>
          </div>

          <div className="col-md-3">
            <h4 className="h6 text-uppercase text-white fw-bold mb-2">
              Official Portals &amp; Sign-In
            </h4>
            <ul className="list-unstyled mb-0">
              <li className="mb-1">
                <Link href="/auth/login?portal=admin" className="link-light text-decoration-none">
                  Command Control HQ Login
                </Link>
              </li>
              <li className="mb-1">
                <Link href="/auth/login?portal=officer" className="link-light text-decoration-none">
                  Officer Field Portal Login
                </Link>
              </li>
              <li className="mb-1">
                <Link href="/auth/login?portal=citizen" className="link-light text-decoration-none">
                  Citizen Sign-In (OTP)
                </Link>
              </li>
              <li>
                <Link href="/admin/sla-rules" className="link-light text-decoration-none">
                  Statutory SLA Rules &amp; Timelines
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-md-2">
            <h4 className="h6 text-uppercase text-white fw-bold mb-2">
              Accessibility &amp; Compliance
            </h4>
            <p className="mb-2">
              Right to Information (RTI) Act 2005 &amp; Motor Vehicles Amendment Act 2019 compliant.
            </p>
            <p className="mb-0">
              Optimized for ₹5,000 Indian smartphones and 2G connectivity with full offline sync.
            </p>
          </div>
        </div>
      </div>

      <div className="fmr-footer-bottom py-2">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>Content Owned &amp; Managed by FixMyRoad Civic Grievance Authority</span>
          <span>GIGW &amp; WCAG 2.1 AA Aligned • Built for Digital India</span>
        </div>
      </div>
    </footer>
  );
};
