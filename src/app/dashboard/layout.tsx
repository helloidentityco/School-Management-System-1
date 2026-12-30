'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTenant } from '@/src/context/TenantContext';
import { DashboardShell } from '@/src/components/dashboard/DashboardShell';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser, isHydrated } = useTenant();
  const router = useRouter();
  const pathname = usePathname() ?? '/dashboard';

  useEffect(() => {
    if (!isHydrated) return;
    if (!currentUser) {
      router.replace(`/login?from=${encodeURIComponent(pathname)}`);
    }
  }, [isHydrated, currentUser, pathname, router]);

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F6FC] px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#D4D8E8] border-t-[#0023BC]" />
          <p className="text-xs font-semibold text-slate-500">
            Restoring workspace session...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return <DashboardShell>{children}</DashboardShell>;
}
