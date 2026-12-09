'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faExclamationTriangle,
  faShieldHalved,
  faChartLine
} from '@fortawesome/free-solid-svg-icons';
import { useQuery } from '@tanstack/react-query';

type Metrics = { total: number; resolved: number; escalated: number; critical: number };

export function HomeMetrics() {
  const { data } = useQuery<Metrics>({
    queryKey: ['dashboard-metrics'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/metrics');
      return (await res.json()) as Metrics;
    }
  });

  const total = data?.total ?? 0;
  const resolved = data?.resolved ?? 0;
  const critical = data?.critical ?? 0;
  const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  return (
    <div className="gov-stat-strip text-white py-3 shadow-sm">
      <div className="container">
        <div className="row g-3 text-center text-md-start">
          <div className="col-6 col-lg-3">
            <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-3">
              <FontAwesomeIcon
                icon={faExclamationTriangle}
                className="fs-3 text-warning"
                aria-hidden="true"
              />
              <div>
                <div className="h3 fw-bold mb-0">{total}</div>
                <div className="small opacity-75">Complaints Filed</div>
              </div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-3">
              <FontAwesomeIcon
                icon={faCheckCircle}
                className="fs-3 text-light"
                aria-hidden="true"
              />
              <div>
                <div className="h3 fw-bold mb-0">{resolved}</div>
                <div className="small opacity-75">Resolved On-Time</div>
              </div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-3">
              <FontAwesomeIcon icon={faChartLine} className="fs-3 text-info" aria-hidden="true" />
              <div>
                <div className="h3 fw-bold mb-0">{rate}%</div>
                <div className="small opacity-75">SLA Success Rate</div>
              </div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-3">
              <FontAwesomeIcon
                icon={faShieldHalved}
                className="fs-3 text-warning"
                aria-hidden="true"
              />
              <div>
                <div className="h3 fw-bold mb-0">{critical}</div>
                <div className="small opacity-75">Critical Hazards (24h)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
