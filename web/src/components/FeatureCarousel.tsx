'use client';

import '@splidejs/react-splide/css';
import { Splide, SplideSlide } from '@splidejs/react-splide';
import React from 'react';
import { useTranslation } from 'react-i18next';

export const FeatureCarousel: React.FC = () => {
  const { t } = useTranslation();

  const slides = [
    { title: t('slide_1_title'), desc: t('slide_1_desc') },
    { title: t('slide_2_title'), desc: t('slide_2_desc') },
    { title: t('slide_3_title'), desc: t('slide_3_desc') }
  ];

  return (
    <Splide
      aria-label="FixMyRoad key capabilities"
      options={{ arrows: false, autoplay: true, interval: 5000, pauseOnHover: true, rewind: true }}
    >
      {slides.map((s) => (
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
};
