'use client';

import Script from 'next/script';
import React, { useEffect, useRef } from 'react';

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      callback: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: (code?: string) => void;
    }
  ) => string;
  remove?: (widgetId: string) => void;
};

export const TurnstileWidget: React.FC<{
  action?: string;
  onToken: (token: string) => void;
}> = ({ action = 'report', onToken }) => {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;

    const tryRender = () => {
      if (cancelled) return;
      const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      const el = containerRef.current;
      if (!api || !el) {
        window.setTimeout(tryRender, 150);
        return;
      }
      if (widgetIdRef.current !== null || el.childElementCount > 0) return;

      widgetIdRef.current = api.render(el, {
        sitekey: siteKey,
        action,
        callback: (token: string) => onTokenRef.current(token),
        'expired-callback': () => onTokenRef.current(''),
        'error-callback': () => onTokenRef.current('')
      });
    };

    const timer = window.setTimeout(tryRender, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (api?.remove && widgetIdRef.current !== null) {
        api.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [action, siteKey]);

  if (!siteKey) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
      />
      <div ref={containerRef} className="mb-3" />
    </>
  );
};
