'use client';

import React from 'react';
import { PortalSettings } from '@/components/PortalSettings';
import { OfficerShell } from '@/shells/OfficerShell';

export default function OfficerSettingsPage() {
  return (
    <OfficerShell>
      <PortalSettings />
    </OfficerShell>
  );
}
