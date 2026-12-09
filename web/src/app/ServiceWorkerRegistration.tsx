'use client';

import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function ServiceWorkerRegistration() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    if (!('serviceWorker' in navigator)) {
      return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    }

    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        if (registration.waiting) setWaitingWorker(registration.waiting);
        registration.addEventListener('updatefound', () => {
          const next = registration.installing;
          if (!next) return;
          next.addEventListener('statechange', () => {
            if (next.state === 'installed' && navigator.serviceWorker.controller) {
              setWaitingWorker(next);
            }
          });
        });
        if ('sync' in registration) {
          void (
            registration as ServiceWorkerRegistration & {
              sync: { register: (tag: string) => Promise<void> };
            }
          ).sync
            .register('fixmyroad-complaints')
            .catch(() => undefined);
        }
      })
      .catch(() => undefined);

    const onMessage = (event: MessageEvent<{ type?: string }>) => {
      if (event.data?.type === 'FLUSH_OFFLINE_QUEUE') {
        window.dispatchEvent(new Event('online'));
      }
    };
    navigator.serviceWorker.addEventListener('message', onMessage);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      navigator.serviceWorker.removeEventListener('message', onMessage);
    };
  }, []);

  if (!installPrompt && !waitingWorker) return null;

  return (
    <div
      className="position-fixed bottom-0 end-0 p-3 d-flex flex-column gap-2"
      style={{ zIndex: 1080 }}
    >
      {installPrompt && (
        <div
          className="alert alert-light border shadow-sm d-flex align-items-center gap-3 mb-0"
          role="region"
          aria-label="Install FixMyRoad"
        >
          <span className="small">Install FixMyRoad for offline road reporting.</span>
          <button
            type="button"
            className="btn btn-dark btn-sm"
            onClick={async () => {
              await installPrompt.prompt();
              setInstallPrompt(null);
            }}
          >
            Install
          </button>
        </div>
      )}
      {waitingWorker && (
        <div
          className="alert alert-warning border shadow-sm d-flex align-items-center gap-3 mb-0"
          role="status"
        >
          <span className="small">A new version of FixMyRoad is available.</span>
          <button
            type="button"
            className="btn btn-dark btn-sm"
            onClick={() => {
              waitingWorker.postMessage({ type: 'SKIP_WAITING' });
              window.location.reload();
            }}
          >
            Update
          </button>
        </div>
      )}
    </div>
  );
}
