import Link from 'next/link';

export default function OfflinePage() {
  return (
    <main id="main-content" tabIndex={-1} className="container py-5 text-center">
      <div className="card fmr-card shadow-sm mx-auto" style={{ maxWidth: 480 }}>
        <div className="card-header fmr-card-header fw-bold">Offline Mode</div>
        <div className="card-body p-4">
          <h1 className="h4 fw-bold mb-2">You are offline</h1>
          <p className="text-secondary small mb-3">
            We saved your draft reports on your device. We will send them automatically as soon as
            your internet comes back.
          </p>
          <Link href="/" className="btn fmr-btn-olive btn-sm fw-semibold">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
