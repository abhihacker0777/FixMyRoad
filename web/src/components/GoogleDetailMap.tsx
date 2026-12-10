'use client';

import {
  faArrowUpRightFromSquare,
  faLocationDot,
  faSpinner
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import React, { useEffect, useRef, useState } from 'react';

interface GoogleDetailMapProps {
  latitude: number;
  longitude: number;
  address?: string;
  complaintCode?: string;
}

export const GoogleDetailMap: React.FC<GoogleDetailMapProps> = ({
  latitude,
  longitude,
  complaintCode
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid'>('roadmap');
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;

  useEffect(() => {
    if (!apiKey || !mapContainerRef.current) return;
    let active = true;

    setOptions({ key: apiKey, v: 'weekly' });
    importLibrary('maps')
      .then((mapsLib) => {
        if (!active || !mapContainerRef.current) return;
        const map = new mapsLib.Map(mapContainerRef.current, {
          center: { lat: latitude, lng: longitude },
          zoom: 16,
          mapTypeId: mapType,
          mapTypeControl: false,
          streetViewControl: true,
          fullscreenControl: true,
          zoomControl: true
        });
        new google.maps.Marker({
          position: { lat: latitude, lng: longitude },
          map,
          title: complaintCode || 'Grievance Location'
        });
        googleMapRef.current = map;
        setMapLoaded(true);
      })
      .catch(() => setMapLoaded(true));

    return () => {
      active = false;
    };
  }, [apiKey, latitude, longitude, complaintCode, mapType]);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

  return (
    <div className="d-flex flex-column gap-2">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 small">
        <span
          className="fw-bold text-uppercase d-flex align-items-center gap-1 text-nowrap"
          style={{ color: '#2B313B' }}
        >
          <FontAwesomeIcon icon={faLocationDot} style={{ color: '#F09B54' }} />
          <span>Defect Location</span>
        </span>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="fw-semibold text-decoration-underline d-inline-flex align-items-center gap-1 text-nowrap"
          style={{ color: '#273318' }}
        >
          <span>Open in Maps</span>
          <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
        </a>
      </div>

      <div
        className="position-relative rounded-3 overflow-hidden border bg-light"
        style={{ height: '240px', borderColor: '#9E9991' }}
      >
        <div ref={mapContainerRef} className="w-100 h-100" />
        {!mapLoaded && (
          <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-light">
            <FontAwesomeIcon icon={faSpinner} spin className="me-2" style={{ color: '#F09B54' }} />
            <span className="small fw-semibold">Loading Google Maps...</span>
          </div>
        )}
        <div className="position-absolute top-0 start-0 m-2 btn-group btn-group-sm shadow-sm">
          {(['roadmap', 'satellite', 'hybrid'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setMapType(t);
                googleMapRef.current?.setMapTypeId(t);
              }}
              className="btn btn-sm fw-semibold text-uppercase"
              style={{
                backgroundColor: mapType === t ? '#273318' : '#ffffff',
                color: mapType === t ? '#F9C36A' : '#2B313B',
                borderColor: '#9E9991'
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
