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
        const box = document.createElement('div');
        box.style.cssText =
          'font-family: system-ui, sans-serif; font-size: 12px; min-width: 200px;';

        const codeEl = document.createElement('strong');
        codeEl.style.color = '#2B313B';
        codeEl.textContent = c.complaintCode;

        const metaEl = document.createElement('div');
        metaEl.style.cssText = `font-weight: 700; color: ${color};`;
        metaEl.textContent = `${c.category} · ${c.severity}`;

        const addrEl = document.createElement('div');
        addrEl.style.cssText = 'color: #5C636E; margin-top: 2px;';
        addrEl.textContent = c.address || '';

        const linkWrap = document.createElement('div');
        linkWrap.style.marginTop = '6px';
        const linkEl = document.createElement('a');
        linkEl.href = `/authority/inspect/${encodeURIComponent(c.complaintCode)}`;
        linkEl.style.cssText = 'color: #273318; font-weight: 700;';
        linkEl.textContent = 'Check Report →';
        linkWrap.appendChild(linkEl);

        box.append(codeEl, metaEl, addrEl, linkWrap);
        infoWindowRef.current?.setContent(box);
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
              <FontAwesomeIcon icon={faLocationDot} className="me-1" aria-hidden="true" />
              Officer Road Map
            </div>
            <h1 className="h3 fw-bold mb-1">
              Live Ward Damage Map{' '}
              <span className="badge fmr-badge-amber fs-6 align-middle">Google Maps</span>
            </h1>
            <p className="small mb-0 text-light">
              See every open road report, repair deadline, and route on one live map.
            </p>
          </div>
          <div className="d-flex gap-1 p-1 rounded-3 bg-dark bg-opacity-50" role="group">
            <button
              type="button"
              onClick={() => setFilter('ALL')}
              className={`btn btn-sm border-0 fw-semibold ${filter === 'ALL' ? 'fmr-btn-gold' : 'text-light'}`}
            >
              All Reports
            </button>
            <button
              type="button"
              onClick={() => setFilter('ACTIVE')}
              className={`btn btn-sm border-0 fw-semibold ${filter === 'ACTIVE' ? 'fmr-btn-gold' : 'text-light'}`}
            >
              Open
            </button>
            <button
              type="button"
              onClick={() => setFilter('BREACH')}
              className={`btn btn-sm border-0 fw-semibold ${filter === 'BREACH' ? 'btn-danger' : 'text-light'}`}
            >
              <FontAwesomeIcon icon={faCircleExclamation} className="me-1" aria-hidden="true" />
              Past Deadline
            </button>
          </div>
        </div>

        {/* Map Mode & Legend */}
        <div className="card fmr-card shadow-sm mb-3">
          <div className="card-body py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2 small">
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bold text-secondary">
                <FontAwesomeIcon icon={faLayerGroup} className="me-1" aria-hidden="true" />
                Map View:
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
                  Street Map
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMapType('hybrid');
                    googleMapRef.current?.setMapTypeId('hybrid');
                  }}
                  className={`btn ${mapType === 'hybrid' ? 'fmr-btn-olive' : 'btn-outline-dark'}`}
                >
                  Satellite View
                </button>
              </div>
            </div>
            <div className="d-flex flex-wrap gap-3 fw-semibold">
              <span>
                <span
                  className="d-inline-block rounded-circle me-1"
                  style={{ width: 10, height: 10, backgroundColor: '#F09B54' }}
                />
                Reported / Fixing Now
              </span>
              <span>
                <span
                  className="d-inline-block rounded-circle me-1"
                  style={{ width: 10, height: 10, backgroundColor: '#dc2626' }}
                />
                Past Deadline
              </span>
              <span>
                <span
                  className="d-inline-block rounded-circle me-1"
                  style={{ width: 10, height: 10, backgroundColor: '#4B5D2A' }}
                />
                Fixed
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
                  aria-hidden="true"
                />
                <span className="small fw-semibold text-secondary">
                  {apiKey
                    ? 'Loading your road map...'
                    : 'Ask your admin to add the Google Maps key to turn on this live map.'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </OfficerShell>
  );
}
