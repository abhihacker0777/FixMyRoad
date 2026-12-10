'use client';

import React from 'react';
import { CitizenShell } from '@/shells/CitizenShell';
import { ReportWizard } from './ReportWizard';

export default function ReportPage() {
  return (
    <CitizenShell>
      <ReportWizard />
    </CitizenShell>
  );
}
