import Link from 'next/link';

export default function OfflinePage() {
  return (
    <main className="container py-5">
      <div className="card border-0 shadow-sm mx-auto" style={{ maxWidth: 520 }}>
        <div className="card-body p-4 text-center">
          <h1 className="h3 fw-bold">You are offline</h1>
          <p className="text-secondary">
            FixMyRoad cannot reach the network right now. You can still draft a road complaint
            offline and it will automatically sync when your connection returns.
          </p>
          <div className="d-flex justify-content-center gap-2">
            <Link className="btn btn-dark" href="/report">
              Draft a complaint
            </Link>
            <Link className="btn btn-outline-dark" href="/">
              Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
