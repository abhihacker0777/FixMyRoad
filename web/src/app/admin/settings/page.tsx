'use client';

import React from 'react';
import { PortalSettings } from '@/components/PortalSettings';
import { AdminShell } from '@/shells/AdminShell';

export default function AdminSettingsPage() {
  return (
    <AdminShell>
      <PortalSettings />
    </AdminShell>
  );
}
