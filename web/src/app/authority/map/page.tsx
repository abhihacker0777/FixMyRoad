'use client';

import {
  faCircleExclamation,
  faLayerGroup,
  faLocationDot,
  faSpinner
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import React, { useEffect, useRef, useState } from 'react';
import { OfficerShell } from '@/shells/OfficerShell';

interface MapComplaint {
  id: string;
  complaintCode: string;
  category: string;
  severity: string;
  status: string;
  address: string;
  latitude: number;
  longitude: number;
  slaDeadline: string;
}

export default function OfficerMapPage() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);

  const [complaints, setComplaints] = useState<MapComplaint[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'BREACH'>('ALL');
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid'>('roadmap');
  const [mapLoaded, setMapLoaded] = useState(false);
  const [nowMs] = useState(() => Date.now());
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;

  useEffect(() => {
    fetch('/api/complaints?limit=100')
      .then((r) => (r.ok ? r.json() : { complaints: [] }))
      .then((res: { complaints?: MapComplaint[] }) => {
        if (res.complaints) setComplaints(res.complaints);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!apiKey || !mapContainerRef.current || googleMapRef.current) return;
    let active = true;
    setOptions({ key: apiKey, v: 'weekly' });

    void importLibrary('maps').then((mapsLib) => {
      if (!active || !mapContainerRef.current || googleMapRef.current) return;
      const map = new mapsLib.Map(mapContainerRef.current, {
        center: { lat: 20.5937, lng: 78.9629 },
        zoom: 5,
        mapTypeId: mapType,
        mapTypeControl: false,
        streetViewControl: true,
        fullscreenControl: true,
        zoomControl: true,
        gestureHandling: 'greedy'
      });

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            map.setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            map.setZoom(13);
          },
          () => undefined,
          { enableHighAccuracy: true, timeout: 6000 }
        );
      }

      infoWindowRef.current = new google.maps.InfoWindow();
      googleMapRef.current = map;
      setMapLoaded(true);
    });

    return () => {
      active = false;
    };
  }, [apiKey, mapType]);

  useEffect(() => {
    if (!googleMapRef.current || !mapLoaded) return;
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    const filtered = complaints.filter((c) => {
      if (filter === 'ACTIVE') return c.status !== 'RESOLVED' && c.status !== 'VERIFIED';
      if (filter === 'BREACH') {
        return new Date(c.slaDeadline).getTime() < nowMs && c.status !== 'RESOLVED';
      }
      return true;
    });

    const bounds = new google.maps.LatLngBounds();
    let hasPoints = false;

    filtered.forEach((c) => {
      if (!c.latitude || !c.longitude) return;
      const isOverdue = new Date(c.slaDeadline).getTime() < nowMs && c.status !== 'RESOLVED';
      const isResolved = c.status === 'RESOLVED' || c.status === 'VERIFIED';
      const color = isOverdue ? '#dc2626' : isResolved ? '#4B5D2A' : '#F09B54';

      const marker = new google.maps.Marker({
        position: { lat: c.latitude, lng: c.longitude },
        map: googleMapRef.current,
        title: c.complaintCode,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: color,
          fillOpacity: 1,
          strokeColor: '#FFFFFF',
          strokeWeight: 2,
          scale: isOverdue ? 9 : 7
        }
      });

      marker.addListener('click', () => {
        infoWindowRef.current?.setContent(`
          <div style="font-family: system-ui, sans-serif; font-size: 12px; min-width: 200px;">
            <strong style="color: #2B313B;">${c.complaintCode}</strong>
            <div style="font-weight: 700; color: ${color};">${c.category} · ${c.severity}</div>
            <div style="color: #5C636E; margin-top: 2px;">${c.address || ''}</div>
            <div style="margin-top: 6px;">
              <a href="/authority/inspect/${c.complaintCode}" style="color: #273318; font-weight: 700;">Inspect Grievance →</a>
            </div>
          </div>
        `);
        infoWindowRef.current?.open(googleMapRef.current, marker);
      });

      markersRef.current.push(marker);
      bounds.extend({ lat: c.latitude, lng: c.longitude });
      hasPoints = true;
    });

    if (hasPoints && filtered.length > 1) {
      googleMapRef.current.fitBounds(bounds);
    }
  }, [complaints, filter, mapLoaded, nowMs]);

  return (
    <OfficerShell>
      <div className="container py-4">
        {/* Header Banner */}
        <div
          className="rounded-3 p-4 mb-4 text-white d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
          style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
        >
          <div>
            <div className="small text-uppercase fw-bold mb-1" style={{ color: '#F9C36A' }}>
              <FontAwesomeIcon icon={faLocationDot} className="me-1" />
              Field Officer GIS Command
            </div>
            <h1 className="h3 fw-bold mb-1">
              Ward Geotagged Live Map{' '}
              <span className="badge fmr-badge-amber fs-6 align-middle">Google Maps</span>
            </h1>
            <p className="small mb-0 text-light">
              Official high-precision Google Maps view of all active grievances, SLA deadlines, and
              repair routes.
            </p>
          </div>
          <div className="btn-group btn-group-sm" role="group">
            <button
              type="button"
              onClick={() => setFilter('ALL')}
              className={`btn fw-semibold ${filter === 'ALL' ? 'fmr-btn-gold' : 'btn-outline-light'}`}
            >
              ALL
            </button>
            <button
              type="button"
              onClick={() => setFilter('ACTIVE')}
              className={`btn fw-semibold ${filter === 'ACTIVE' ? 'fmr-btn-gold' : 'btn-outline-light'}`}
            >
              ACTIVE
            </button>
            <button
              type="button"
              onClick={() => setFilter('BREACH')}
              className={`btn fw-semibold ${filter === 'BREACH' ? 'btn-danger' : 'btn-outline-danger'}`}
            >
              <FontAwesomeIcon icon={faCircleExclamation} className="me-1" />
              SLA Breached
            </button>
          </div>
        </div>

        {/* Map Mode & Legend */}
        <div className="card fmr-card shadow-sm mb-3">
          <div className="card-body py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2 small">
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bold text-secondary">
                <FontAwesomeIcon icon={faLayerGroup} className="me-1" />
                Map Mode:
              </span>
              <div className="btn-group btn-group-sm">
                <button
                  type="button"
                  onClick={() => {
                    setMapType('roadmap');
                    googleMapRef.current?.setMapTypeId('roadmap');
                  }}
                  className={`btn ${mapType === 'roadmap' ? 'fmr-btn-olive' : 'btn-outline-dark'}`}
                >
                  Roadmap
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMapType('hybrid');
                    googleMapRef.current?.setMapTypeId('hybrid');
                  }}
                  className={`btn ${mapType === 'hybrid' ? 'fmr-btn-olive' : 'btn-outline-dark'}`}
                >
                  Satellite HD
                </button>
              </div>
            </div>
            <div className="d-flex flex-wrap gap-3 fw-semibold">
              <span>
                <span
                  className="d-inline-block rounded-circle me-1"
                  style={{ width: 10, height: 10, backgroundColor: '#F09B54' }}
                />
                Submitted / In Progress
              </span>
              <span>
                <span
                  className="d-inline-block rounded-circle me-1"
                  style={{ width: 10, height: 10, backgroundColor: '#dc2626' }}
                />
                SLA Breached
              </span>
              <span>
                <span
                  className="d-inline-block rounded-circle me-1"
                  style={{ width: 10, height: 10, backgroundColor: '#4B5D2A' }}
                />
                Resolved
              </span>
            </div>
          </div>
        </div>

        {/* Google Map Canvas */}
        <div className="card fmr-card shadow-sm overflow-hidden">
          <div
            className="position-relative"
            style={{ height: '540px', backgroundColor: '#f1f5f9' }}
          >
            <div ref={mapContainerRef} className="w-100 h-100" />
            {!mapLoaded && (
              <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-light">
                <FontAwesomeIcon
                  icon={faSpinner}
                  spin
                  className="fs-3 mb-2"
                  style={{ color: '#F09B54' }}
                />
                <span className="small fw-semibold text-secondary">
                  {apiKey
                    ? 'Loading Ward Geotagged Map...'
                    : 'Set NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY to load live Google Map'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </OfficerShell>
  );
}
