import type { Metadata } from 'next';
import { config } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.css';
import { Providers } from './providers';
import { ServiceWorkerRegistration } from './ServiceWorkerRegistration';
import { GovtHeader } from '@/components/GovtHeader';
import { GovtFooter } from '@/components/GovtFooter';
import { env } from '@/lib/env';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

config.autoAddCss = false;

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
  title: 'FixMyRoad | सड़क प्रहरी — Civic Road Grievance Portal',
  description: 'Report road hazards and track statutory SLA repairs across India.',
  applicationName: 'FixMyRoad',
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'FixMyRoad | सड़क प्रहरी',
    title: 'FixMyRoad | सड़क प्रहरी — Civic Road Grievance Portal',
    description:
      'Report potholes, road damage, and track statutory SLA repairs with transparent audit logs.',
    images: [{ url: '/hero.webp', width: 640, height: 420, alt: 'FixMyRoad Civic Portal' }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FixMyRoad | सड़क प्रहरी',
    description: 'Report road hazards and track statutory SLA repairs across India.',
    images: ['/hero.webp']
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://maps.googleapis.com" />
        <link rel="preconnect" href="https://maps.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="d-flex flex-column min-vh-100">
        <Providers>
          <GovtHeader />
          <div id="main-content" className="flex-grow-1" tabIndex={-1}>
            {children}
          </div>
          <GovtFooter />
        </Providers>
        <ServiceWorkerRegistration />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
