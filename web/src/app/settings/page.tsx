import Link from 'next/link';

export default function SettingsPage() {
  return (
    <main className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 fw-bold mb-0">Settings</h1>
        <Link className="btn btn-outline-dark btn-sm" href="/">
          Back home
        </Link>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <p className="text-secondary mb-0">
            Account, notification, and privacy preferences are managed through Supabase Auth.
          </p>
        </div>
      </div>
    </main>
  );
}
