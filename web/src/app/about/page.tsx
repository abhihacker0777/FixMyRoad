import Link from 'next/link';

export default function AboutPage() {
  return (
    <main className="container py-5">
      <nav aria-label="breadcrumb" className="mb-3 small">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link href="/">Home</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Citizen Charter &amp; About
          </li>
        </ol>
      </nav>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 fw-bold mb-0 gov-section-title">Citizen Charter &amp; About FixMyRoad</h1>
        <Link className="btn btn-outline-dark btn-sm" href="/">
          Back home
        </Link>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <p className="mb-2">
            FixMyRoad | सड़क प्रहरी is an Indian civic road-grievance platform with EXIF-stripped and
            privacy-blurred photo handling, statutory SLA deadlines, BullMQ escalation workers, and
            an append-only audit trail.
          </p>
          <p className="text-secondary mb-0">
            OpenAPI 3.1 documentation is available at <Link href="/api/openapi">/api/openapi</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
