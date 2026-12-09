'use client';

import { useQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState } from 'react';

const GoogleLocationPicker = dynamic(
  () => import('@/components/GoogleLocationPicker').then((m) => m.GoogleLocationPicker),
  {
    ssr: false,
    loading: () => <div className="border rounded p-4 text-secondary">Loading map…</div>
  }
);

export default function PublicMapPage() {
  const [center, setCenter] = useState({ latitude: 28.6139, longitude: 77.209 });
  const { data } = useQuery({
    queryKey: ['heatmap'],
    queryFn: async () => {
      const res = await fetch('/api/complaints/heatmap');
      return (await res.json()) as {
        points: Array<{ latitude: number; longitude: number; severity: string; category: string }>;
      };
    }
  });

  return (
    <main className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 fw-bold mb-0">Public hazard map</h1>
        <Link className="btn btn-outline-dark btn-sm" href="/">
          Back home
        </Link>
      </div>
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <GoogleLocationPicker
            latitude={center.latitude}
            longitude={center.longitude}
            onChange={(latitude, longitude) => setCenter({ latitude, longitude })}
          />
        </div>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <p className="text-secondary">Active reported road hazards: {data?.points.length ?? 0}</p>
          <ul className="list-group list-group-flush">
            {(data?.points ?? []).slice(0, 20).map((point, index) => (
              <li key={index} className="list-group-item px-0">
                {point.category} ({point.severity}) — {point.latitude.toFixed(4)},{' '}
                {point.longitude.toFixed(4)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
