'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useDraftStore } from '@/stores/draftStore';

const LocationPicker = dynamic(
  () => import('@/components/LocationPicker').then((m) => m.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div className="border rounded p-4" style={{ minHeight: '330px' }}>
        Loading map…
      </div>
    )
  }
);

interface Step2LocationProps {
  onNext: () => void;
  onBack: () => void;
}

export const Step2Location: React.FC<Step2LocationProps> = ({ onNext, onBack }) => {
  const { draft, setDraft } = useDraftStore();
  const geo = useGeolocation();

  const lat = draft.latitude ?? geo.latitude ?? 28.6139;
  const lng = draft.longitude ?? geo.longitude ?? 77.209;

  return (
    <div>
      <h2 className="h5 fw-bold mb-1" style={{ color: '#2B313B' }}>
        Step 2: Mark where the problem is
      </h2>
      <p className="small mb-3" style={{ color: '#5C636E' }}>
        Type the street or a nearby landmark, then move the map pin to match.
      </p>

      <div className="row g-3 mb-3">
        <div className="col-md-9">
          <label className="form-label fw-semibold" htmlFor="step2Address">
            Street or nearby landmark *
          </label>
          <input
            id="step2Address"
            type="text"
            className="form-control"
            value={draft.address}
            onChange={(e) => setDraft({ address: e.target.value })}
            placeholder="e.g. Outer Circle, Connaught Place, New Delhi"
          />
        </div>
        <div className="col-md-3">
          <label className="form-label fw-semibold" htmlFor="step2Pincode">
            PIN Code
          </label>
          <input
            id="step2Pincode"
            type="text"
            className="form-control"
            value={draft.pincode}
            onChange={(e) => setDraft({ pincode: e.target.value })}
            placeholder="110001"
          />
        </div>
      </div>

      <div className="row g-2 mb-3 align-items-end">
        <div className="col-sm-4">
          <label className="form-label small fw-semibold" htmlFor="step2Lat">
            Latitude
          </label>
          <input
            id="step2Lat"
            type="number"
            step="any"
            className="form-control"
            value={lat}
            onChange={(e) => setDraft({ latitude: Number(e.target.value) })}
          />
        </div>
        <div className="col-sm-4">
          <label className="form-label small fw-semibold" htmlFor="step2Lng">
            Longitude
          </label>
          <input
            id="step2Lng"
            type="number"
            step="any"
            className="form-control"
            value={lng}
            onChange={(e) => setDraft({ longitude: Number(e.target.value) })}
          />
        </div>
        <div className="col-sm-4">
          <button
            type="button"
            className="btn btn-outline-dark w-100"
            onClick={() => {
              geo.getCurrentLocation();
              if (geo.latitude && geo.longitude) {
                setDraft({
                  latitude: Number(geo.latitude.toFixed(6)),
                  longitude: Number(geo.longitude.toFixed(6))
                });
              }
            }}
          >
            {geo.loading ? 'Finding your location…' : 'Use my current location'}
          </button>
        </div>
      </div>

      <LocationPicker
        latitude={lat}
        longitude={lng}
        onChange={(nextLat, nextLng) => setDraft({ latitude: nextLat, longitude: nextLng })}
      />

      <div className="d-flex justify-content-between mt-4">
        <button type="button" className="btn btn-outline-secondary" onClick={onBack}>
          ← Back to photo
        </button>
        <button
          type="button"
          className="btn fmr-btn-olive fw-semibold"
          disabled={draft.address.trim().length < 5}
          onClick={() => {
            setDraft({ latitude: lat, longitude: lng });
            onNext();
          }}
        >
          Next: Describe the problem →
        </button>
      </div>
    </div>
  );
};
