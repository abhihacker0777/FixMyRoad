'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Workbox } from 'workbox-window';
import { deleteOfflineDraft, getOfflineDrafts } from '@/lib/idb';

export function ServiceWorkerRegister() {
  const [updateReady, setUpdateReady] = useState(false);
  const [syncedCount, setSyncedCount] = useState(0);
  const wbRef = useRef<Workbox | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      const wb = new Workbox('/sw.js');
      wb.addEventListener('waiting', () => setUpdateReady(true));
      wbRef.current = wb;
      void wb.register().catch(() => undefined);
    }

    const flushOfflineDrafts = async () => {
      if (!navigator.onLine) return;
      const drafts = await getOfflineDrafts().catch(() => []);
      if (!drafts.length) return;

      let synced = 0;
      for (const draft of drafts) {
        try {
          const res = await fetch('/api/complaints', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              photoDataUrl: draft.photoDataUrl,
              latitude: draft.latitude,
              longitude: draft.longitude,
              address: draft.address,
              category: draft.category,
              severity: draft.severity,
              roadCategory: draft.roadCategory,
              description: draft.description
            })
          });
          if (res.ok) {
            await deleteOfflineDraft(draft.id);
            synced += 1;
          }
        } catch {
          // Leave in IndexedDB for next online retry
        }
      }
      if (synced > 0) setSyncedCount(synced);
    };

    const handleOnline = () => {
      void flushOfflineDrafts();
    };

    window.addEventListener('online', handleOnline);
    void flushOfflineDrafts();

    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!updateReady && syncedCount === 0) return null;

  return (
    <div
      className="position-fixed bottom-0 end-0 m-3 d-flex flex-column gap-2"
      style={{ zIndex: 1090 }}
    >
      {syncedCount > 0 && (
        <div
          className="alert shadow d-flex align-items-center justify-content-between gap-2 mb-0"
          style={{ backgroundColor: '#4B5D2A', color: '#ffffff' }}
          role="status"
        >
          <span className="small">
            Synced {syncedCount} offline grievance draft(s) to the portal.
          </span>
          <button
            type="button"
            className="btn-close btn-close-white btn-sm"
            aria-label="Close"
            onClick={() => setSyncedCount(0)}
          />
        </div>
      )}

      {updateReady && (
        <div
          className="alert shadow d-flex align-items-center gap-2 mb-0"
          style={{ backgroundColor: '#2B313B', color: '#ffffff' }}
          role="status"
        >
          <span className="small">A portal update is available.</span>
          <button
            type="button"
            className="btn btn-sm fmr-btn-gold fw-semibold"
            onClick={() => {
              wbRef.current?.messageSkipWaiting();
              window.location.reload();
            }}
          >
            Refresh
          </button>
        </div>
      )}
    </div>
  );
}
