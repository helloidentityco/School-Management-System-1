'use client';

import React from 'react';
import { TenantProvider } from '@/src/context/TenantContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <TenantProvider>{children}</TenantProvider>;
}
