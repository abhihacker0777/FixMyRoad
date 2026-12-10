'use client';

import React from 'react';
import { SuperAdminPanel } from '@/components/SuperAdminPanel';
import { AdminShell } from '@/shells/AdminShell';

export default function SuperAdminPage() {
  return (
    <AdminShell>
      <SuperAdminPanel />
    </AdminShell>
  );
}
