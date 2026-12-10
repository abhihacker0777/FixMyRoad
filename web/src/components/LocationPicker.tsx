'use client';

import { faCrosshairs, faLayerGroup, faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import React, { useEffect, useRef, useState } from 'react';

interface LocationPickerProps {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number, resolvedAddress?: string) => void;
}

let mapsOptionsInitialized = false;

export const LocationPicker: React.FC<LocationPickerProps> = ({
  latitude,
  longitude,
  onChange
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const reverseGeocode = (lat: number, lng: number) => {
    if (typeof google === 'undefined' || !google.maps?.Geocoder) {
      onChangeRef.current(lat, lng);
      return;
    }
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === 'OK' && results?.[0]?.formatted_address) {
        onChangeRef.current(lat, lng, results[0].formatted_address);
      } else {
        onChangeRef.current(lat, lng);
      }
    });
  };

  useEffect(() => {
    if (!apiKey || !containerRef.current || mapRef.current) return;
    let active = true;

    if (!mapsOptionsInitialized) {
      setOptions({ key: apiKey, v: 'weekly' });
      mapsOptionsInitialized = true;
    }

    void importLibrary('maps').then(({ Map }) => {
      if (!active || !containerRef.current || mapRef.current) return;
      const map = new Map(containerRef.current, {
        center: { lat: latitude, lng: longitude },
        zoom: 15,
        mapTypeControl: false
      });
      const marker = new google.maps.Marker({
        position: { lat: latitude, lng: longitude },
        map,
        draggable: true
      });
      map.addListener('click', (e: google.maps.MapMouseEvent) => {
        if (!e.latLng) return;
        const lat = e.latLng.lat();
        const lng = e.latLng.lng();
        marker.setPosition({ lat, lng });
        reverseGeocode(lat, lng);
      });
      marker.addListener('dragend', () => {
        const pos = marker.getPosition();
        if (pos) reverseGeocode(pos.lat(), pos.lng());
      });
      mapRef.current = map;
      markerRef.current = marker;
    });

    return () => {
      active = false;
    };
  }, [apiKey, latitude, longitude]);

  useEffect(() => {
    if (mapRef.current && markerRef.current) {
      const nextPos = { lat: latitude, lng: longitude };
      markerRef.current.setPosition(nextPos);
      mapRef.current.panTo(nextPos);
    }
  }, [latitude, longitude]);

  const handleAddressSearch = () => {
    if (!searchQuery.trim() || typeof google === 'undefined' || !google.maps?.Geocoder) return;
    setSearching(true);
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: searchQuery }, (results, status) => {
      setSearching(false);
      if (status === 'OK' && results?.[0]?.geometry?.location) {
        const loc = results[0].geometry.location;
        const lat = loc.lat();
        const lng = loc.lng();
        mapRef.current?.setCenter({ lat, lng });
        mapRef.current?.setZoom(16);
        markerRef.current?.setPosition({ lat, lng });
        onChangeRef.current(lat, lng, results[0].formatted_address);
      }
    });
  };

  const handleRecenterGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      mapRef.current?.setCenter({ lat, lng });
      mapRef.current?.setZoom(16);
      markerRef.current?.setPosition({ lat, lng });
      reverseGeocode(lat, lng);
    });
  };

  if (!apiKey) {
    return (
      <div className="alert alert-secondary small mb-0">
        Map preview is off because the site map key is missing. Your pinned spot:{' '}
        {latitude.toFixed(4)}, {longitude.toFixed(4)}
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-2">
      <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between">
        <div className="input-group input-group-sm" style={{ maxWidth: '340px' }}>
          <input
            type="text"
            aria-label="Search a nearby street or landmark"
            className="form-control"
            placeholder="Search a nearby street or landmark..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddressSearch();
              }
            }}
          />
          <button
            type="button"
            aria-label="Search location"
            onClick={handleAddressSearch}
            disabled={searching}
            className="btn btn-outline-dark"
          >
            <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />
          </button>
        </div>

        <div className="d-flex gap-2">
          <div className="btn-group btn-group-sm">
            <button
              type="button"
              onClick={() => {
                setMapType('roadmap');
                mapRef.current?.setMapTypeId('roadmap');
              }}
              className={`btn ${mapType === 'roadmap' ? 'fmr-btn-olive' : 'btn-outline-dark'}`}
            >
              <FontAwesomeIcon icon={faLayerGroup} className="me-1" aria-hidden="true" />
              Street Map
            </button>
            <button
              type="button"
              onClick={() => {
                setMapType('hybrid');
                mapRef.current?.setMapTypeId('hybrid');
              }}
              className={`btn ${mapType === 'hybrid' ? 'fmr-btn-olive' : 'btn-outline-dark'}`}
            >
              Satellite View
            </button>
          </div>
          <button
            type="button"
            onClick={handleRecenterGps}
            className="btn btn-sm btn-outline-dark"
            title="Jump to my current location"
            aria-label="Jump to my current location"
          >
            <FontAwesomeIcon icon={faCrosshairs} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="w-100 rounded border"
        style={{ height: '280px', borderColor: '#9E9991' }}
      />
    </div>
  );
};
