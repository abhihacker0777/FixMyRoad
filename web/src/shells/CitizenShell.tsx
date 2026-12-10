'use client';

import React from 'react';
import { GovtFooter } from '../gov/GovtFooter';
import { GovtHeader } from '../gov/GovtHeader';
import { GovtNav } from '../gov/GovtNav';

export const CitizenShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-vh-100 d-flex flex-column">
    <GovtHeader />
    <GovtNav />
    <main id="main-content" tabIndex={-1} className="flex-grow-1">
      {children}
    </main>
    <GovtFooter />
  </div>
);
