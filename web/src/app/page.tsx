import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faExclamationTriangle, faSearch } from '@fortawesome/free-solid-svg-icons';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { HomeMetrics } from '@/components/HomeMetrics';
import { Reveal } from '@/components/Reveal';

const FeatureCarousel = dynamic(
  () => import('@/components/FeatureCarousel').then((m) => m.FeatureCarousel),
  { loading: () => <div className="bg-white border rounded p-4">Loading highlights…</div> }
);

const SERVICES = [
  [
    'bi-exclamation-diamond-fill text-warning',
    'Report Road Hazard',
    'Submit geotagged pothole or damage evidence.',
    '/report'
  ],
  [
    'bi-search text-primary',
    'Track Complaint',
    'Check live SLA countdown and officer status.',
    '/track'
  ],
  [
    'bi-geo-alt-fill text-success',
    'Public Hazard Map',
    'View active civic grievances across wards.',
    '/map'
  ],
  [
    'bi-shield-check text-danger',
    'Command Control HQ',
    'Monitor SLA escalations and audit logs.',
    '/admin'
  ]
] as const;

const SLA_CHARTER = [
  ['CRITICAL', 'Cave-in / Major Collapse', '24 Hours', 'text-bg-danger'],
  ['HIGH', 'Deep Pothole / Waterlogging', '48 Hours', 'text-bg-warning'],
  ['MEDIUM', 'Broken Surface / Shoulder Damage', '72 Hours', 'text-bg-info'],
  ['LOW', 'Minor Road Crack / Marking', '120 Hours', 'text-bg-secondary']
] as const;

export default function HomePage() {
  return (
    <main>
      <section className="hero-banner text-white py-5">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <Reveal>
                <span className="badge bg-saffron text-dark fw-bold mb-3">
                  Government of India • Statutory Road SLA Portal
                </span>
                <h1 className="display-5 fw-bold">Report a road problem. Track the fix.</h1>
                <p className="lead text-light opacity-75 mb-3">
                  Report road hazards, potholes, and broken asphalt directly to responsible local
                  authorities. Track resolution against statutory SLA deadlines with automatic
                  escalation.
                </p>
                <div className="d-flex flex-wrap gap-2 mb-4 small">
                  <span className="badge text-bg-light">Critical: 24h</span>
                  <span className="badge text-bg-light">High: 48h</span>
                  <span className="badge text-bg-light">Medium: 72h</span>
                  <span className="badge text-bg-light">Privacy-Safe AI</span>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <Link className="btn btn-warning btn-lg fw-semibold" href="/report">
                    <FontAwesomeIcon
                      icon={faExclamationTriangle}
                      className="me-2"
                      aria-hidden="true"
                    />
                    Report a road issue
                    <FontAwesomeIcon icon={faArrowRight} className="ms-2" aria-hidden="true" />
                  </Link>
                  <Link className="btn btn-gov-green btn-lg fw-semibold" href="/track">
                    <FontAwesomeIcon icon={faSearch} className="me-2" aria-hidden="true" />
                    Track a complaint
                  </Link>
                </div>
              </Reveal>
            </div>
            <div className="col-lg-5">
              <img
                src="/hero.webp"
                alt="Report road damage"
                width={640}
                height={420}
                sizes="(max-width: 992px) 100vw, 42vw"
                fetchPriority="high"
                className="img-fluid rounded-3 shadow border border-light"
              />
            </div>
          </div>
        </div>
      </section>

      <HomeMetrics />

      <section className="container py-5">
        <h2 className="h3 fw-bold mb-4 gov-section-title">FixMyRoad at a Glance</h2>
        <div className="row g-3 mb-5">
          {SERVICES.map(([iconClass, title, desc, href]) => (
            <div key={title} className="col-sm-6 col-lg-3">
              <Link
                href={href}
                className="card border-0 shadow-sm h-100 text-decoration-none text-dark card-hover"
              >
                <div className="card-body">
                  <i className={`bi ${iconClass} fs-2 mb-2 d-block`} aria-hidden="true" />
                  <h3 className="h6 fw-bold">{title}</h3>
                  <p className="small text-secondary mb-0">{desc}</p>
                </div>
              </Link>
            </div>
          ))}
        </div>

        <div className="row g-4 align-items-stretch">
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-header bg-white fw-bold">
                <i className="bi bi-journal-check text-saffron me-2" aria-hidden="true" />
                Statutory Citizen Charter SLA Matrix
              </div>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Priority</th>
                      <th>Hazard Category</th>
                      <th>Resolution SLA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SLA_CHARTER.map(([level, hazard, sla, badgeClass]) => (
                      <tr key={level}>
                        <td>
                          <span className={`badge ${badgeClass}`}>{level}</span>
                        </td>
                        <td>{hazard}</td>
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
      </section>
    </main>
  );
}
