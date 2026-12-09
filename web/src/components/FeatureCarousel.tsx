'use client';

import '@splidejs/react-splide/css';
import { Splide, SplideSlide } from '@splidejs/react-splide';

const features = [
  ['Evidence first', 'Attach a clear location and description so the right team can act.'],
  ['Transparent timelines', 'See status changes and service-level deadlines in one place.'],
  ['Privacy aware', 'Images are stripped of EXIF metadata and blurred for citizen privacy.']
] as const;

export function FeatureCarousel() {
  return (
    <Splide
      aria-label="FixMyRoad features"
      options={{ arrows: false, autoplay: true, interval: 5000, pauseOnHover: true, rewind: true }}
    >
      {features.map(([title, description]) => (
        <SplideSlide key={title}>
          <div className="bg-white border rounded p-4 h-100 card-hover">
            <h2 className="h5">{title}</h2>
            <p className="text-secondary mb-0">{description}</p>
          </div>
        </SplideSlide>
      ))}
    </Splide>
  );
}
