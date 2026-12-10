'use client';

import React from 'react';

export const TricolorBar: React.FC = () => (
  <div className="fmr-tricolor" aria-hidden="true">
    <div className="flex-fill" style={{ backgroundColor: '#F09B54' }} />
    <div className="flex-fill" style={{ backgroundColor: '#F9C36A' }} />
    <div className="flex-fill" style={{ backgroundColor: '#4B5D2A' }} />
  </div>
);
