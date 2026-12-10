import Link from 'next/link';

export default function OfflinePage() {
  return (
    <main className="container py-5 text-center">
      <div className="card fmr-card shadow-sm mx-auto" style={{ maxWidth: 480 }}>
        <div className="card-header fmr-card-header fw-bold">Offline Mode</div>
        <div className="card-body p-4">
          <h1 className="h4 fw-bold mb-2">You are currently offline</h1>
          <p className="text-secondary small mb-3">
            Saved grievance drafts in your browser will sync automatically once your connection
            returns.
          </p>
          <Link href="/" className="btn fmr-btn-olive btn-sm fw-semibold">
            Return to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
