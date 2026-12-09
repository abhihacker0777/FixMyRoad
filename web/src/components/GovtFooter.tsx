import Link from 'next/link';
import { TricolorBar } from './GovtHeader';

export function GovtFooter() {
  return (
    <footer className="bg-dark text-light mt-5 small">
      <TricolorBar />
      <div className="container py-4">
        <div className="row g-4">
          <div className="col-md-5">
            <div className="d-flex align-items-center gap-2 mb-2">
              <img
                src="/emblem.svg"
                alt="FixMyRoad Emblem"
                width={32}
                height={32}
                loading="lazy"
                decoding="async"
              />
              <strong className="text-white">FixMyRoad | सड़क प्रहरी</strong>
            </div>
            <p className="text-secondary mb-0">
              A nationwide statutory civic grievance platform enforcing binding Service Level
              Agreements (SLAs) for pothole remediation, surface repairs, and citizen safety.
            </p>
          </div>
          <div className="col-md-3">
            <h3 className="h6 text-uppercase text-white">24x7 Helplines</h3>
            <ul className="list-unstyled text-secondary mb-0">
              <li>1033: National Highways (NHAI)</li>
              <li>1913: Municipal Corporation</li>
              <li>1077: District Disaster Relief</li>
              <li>112: National Emergency</li>
            </ul>
          </div>
          <div className="col-md-4">
            <h3 className="h6 text-uppercase text-white">Official Portals</h3>
            <ul className="list-unstyled mb-0">
              <li>
                <Link className="link-light text-decoration-none" href="/admin">
                  Command Control HQ
                </Link>
              </li>
              <li>
                <Link className="link-light text-decoration-none" href="/authority">
                  Officer Field Portal
                </Link>
              </li>
              <li>
                <Link className="link-light text-decoration-none" href="/about">
                  Citizen SLA Charter
                </Link>
              </li>
              <li>
                <Link className="link-light text-decoration-none" href="/api/openapi">
                  OpenAPI Specification
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="bg-black text-secondary py-2 border-top border-secondary">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>Content Owned &amp; Managed by FixMyRoad Civic Grievance Authority</span>
          <span>GIGW &amp; WCAG 2.1 AA Aligned • Built for Digital India</span>
        </div>
      </div>
    </footer>
  );
}
