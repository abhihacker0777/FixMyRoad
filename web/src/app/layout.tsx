import '@fortawesome/fontawesome-svg-core/styles.css';
import { config } from '@fortawesome/fontawesome-svg-core';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';
import { ServiceWorkerRegister } from './ServiceWorkerRegister';

config.autoAddCss = false;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://fixmyroad-two.vercel.app'),
  title: 'FixMyRoad | सड़क प्रहरी — Civic Road Grievance Portal',
  description:
    'Report potholes, broken surfaces, and road hazards with SLA tracking and automatic escalation.',
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'FixMyRoad | सड़क प्रहरी — Civic Road Grievance Portal',
    description:
      'Report a broken road. Track the fix on time with automatic deadlines and escalation.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'FixMyRoad | सड़क प्रहरी',
    images: [
      {
        url: '/nhailogo.png',
        width: 840,
        height: 560,
        alt: 'FixMyRoad Civic Road Grievance Portal'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FixMyRoad | सड़क प्रहरी — Civic Road Grievance Portal',
    description:
      'Report a broken road. Track the fix on time with automatic deadlines and escalation.',
    images: ['/nhailogo.png']
  }
};

export const viewport: Viewport = {
  themeColor: '#2B313B'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="icon" href="/icons/icon-192.png" type="image/png" />
        <link rel="preconnect" href="https://maps.googleapis.com" />
        <link rel="preconnect" href="https://maps.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="d-flex flex-column min-vh-100">
        <a href="#main-content" className="fmr-skip-link">
          Skip to main content
        </a>
        <Providers>
          {children}
          <ServiceWorkerRegister />
        </Providers>
      </body>
    </html>
  );
}
