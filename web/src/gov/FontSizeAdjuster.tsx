'use client';

import React, { useEffect, useState } from 'react';

export const FontSizeAdjuster: React.FC = () => {
  const [scale, setScale] = useState<'sm' | 'md' | 'lg'>('md');

  useEffect(() => {
    document.documentElement.style.fontSize =
      scale === 'sm' ? '14px' : scale === 'lg' ? '18px' : '16px';
  }, [scale]);

  return (
    <div className="btn-group btn-group-sm" role="group" aria-label="Font size">
      <button
        type="button"
        title="Decrease text size (A-)"
        aria-label="Decrease text size"
        aria-pressed={scale === 'sm'}
        className={`btn btn-sm px-2 ${scale === 'sm' ? 'fmr-btn-gold fw-bold' : 'btn-outline-light'}`}
        onClick={() => setScale('sm')}
      >
        A-
      </button>
      <button
        type="button"
        title="Default text size (A)"
        aria-label="Default text size"
        aria-pressed={scale === 'md'}
        className={`btn btn-sm px-2 ${scale === 'md' ? 'fmr-btn-gold fw-bold' : 'btn-outline-light'}`}
        onClick={() => setScale('md')}
      >
        A
      </button>
      <button
        type="button"
        title="Increase text size (A+)"
        aria-label="Increase text size"
        aria-pressed={scale === 'lg'}
        className={`btn btn-sm px-2 ${scale === 'lg' ? 'fmr-btn-gold fw-bold' : 'btn-outline-light'}`}
        onClick={() => setScale('lg')}
      >
        A+
      </button>
    </div>
  );
};
