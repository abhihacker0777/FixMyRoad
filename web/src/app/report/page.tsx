import Link from 'next/link';
import { ReportForm } from './ReportForm';

export default function ReportPage() {
  return (
    <main className="container py-4 py-md-5">
      <nav aria-label="breadcrumb" className="mb-3 small">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link href="/">Home</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Report Grievance
          </li>
        </ol>
      </nav>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1 gov-section-title">Report a Road Grievance</h1>
          <p className="text-secondary small mb-0">
            Attach geotagged photo evidence. EXIF metadata is stripped and faces/plates are
            privacy-blurred automatically.
          </p>
        </div>
        <Link className="btn btn-outline-dark btn-sm" href="/">
          Back to Portal
        </Link>
      </div>
      <ReportForm />
    </main>
  );
}
