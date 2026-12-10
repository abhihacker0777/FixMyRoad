'use client';

import '@splidejs/react-splide/css';
import { Splide, SplideSlide } from '@splidejs/react-splide';
import React from 'react';

const SLIDES = [
  {
    title: 'Geotagged Photo Evidence',
    desc: 'Capture road hazards directly from your device. EXIF metadata is stripped and faces or number plates are automatically blurred.'
  },
  {
    title: 'Statutory SLA Deadlines',
    desc: 'Critical hazards escalate within 24 hours, High within 48 hours, Medium within 72 hours, and Low within 120 hours.'
  },
  {
    title: 'Offline 2G Draft Support',
    desc: 'Save road grievance drafts offline in IndexedDB and submit automatically when network connectivity returns.'
  }
];

export const FeatureCarousel: React.FC = () => (
  <Splide
    aria-label="FixMyRoad key capabilities"
    options={{ arrows: false, autoplay: true, interval: 5000, pauseOnHover: true, rewind: true }}
  >
    {SLIDES.map((s) => (
      <SplideSlide key={s.title}>
        <div className="card fmr-card shadow-sm h-100">
          <div className="card-body p-4">
            <h3 className="h5 fw-bold mb-2" style={{ color: '#2B313B' }}>
              {s.title}
            </h3>
            <p className="small mb-0" style={{ color: '#5C636E' }}>
              {s.desc}
            </p>
          </div>
        </div>
      </SplideSlide>
    ))}
  </Splide>
);
