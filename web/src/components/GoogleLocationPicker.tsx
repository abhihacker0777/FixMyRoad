/// <reference types="google.maps" />
'use client';

import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import { useEffect, useRef, useState } from 'react';
import { env } from '@/lib/env';

type Props = {
  latitude: number;
  longitude: number;
  onChange: (latitude: number, longitude: number) => void;
};

let mapsReady: Promise<google.maps.MapsLibrary> | null = null;

function loadMapsLibrary(): Promise<google.maps.MapsLibrary> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Maps require a browser'));
  if (!env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY) {
    return Promise.reject(new Error('Google Maps is not configured yet.'));
  }
  if (!mapsReady) {
    setOptions({ key: env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY, v: 'weekly' });
    mapsReady = importLibrary('maps');
  }
  return mapsReady;
}

export function GoogleLocationPicker({ latitude, longitude, onChange }: Props) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadMapsLibrary()
      .then(async ({ Map }) => {
        if (!active || !elementRef.current) return;
        const { Marker } = await importLibrary('marker');
        if (!active || !elementRef.current) return;
        const center = { lat: latitude, lng: longitude };
        const map = new Map(elementRef.current, {
          center,
          zoom: 15,
          streetViewControl: false,
          mapTypeControl: false
        });
        const marker = new Marker({
          position: center,
          map,
          draggable: true,
          title: 'Complaint location'
        });
        map.addListener('click', (event: google.maps.MapMouseEvent) => {
          if (event.latLng) onChange(event.latLng.lat(), event.latLng.lng());
        });
        marker.addListener('dragend', () => {
          const position = marker.getPosition();
          if (position) onChange(position.lat(), position.lng());
        });
      })
      .catch((reason: Error) => active && setError(reason.message));
    return () => {
      active = false;
    };
  }, [latitude, longitude, onChange]);

  return (
    <div>
      <div
        className="rounded overflow-hidden border"
        ref={elementRef}
        style={{ minHeight: 260 }}
        aria-label="Choose complaint location"
      />
      {error && (
        <p className="small text-secondary mt-2 mb-0" role="status">
          {error} You can still enter coordinates manually.
        </p>
      )}
    </div>
  );
}
