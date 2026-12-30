'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTenant } from '@/src/context/TenantContext';
import {
  AssociatePermissionKey,
  canViewFinancials,
  hasAnyAssociateBillingPermission,
} from '@/src/lib/types';

export function PrincipalFinancialGuard({
  children,
  associatePermission,
  allowAnyBilling,
}: {
  children: React.ReactNode;
  associatePermission?: AssociatePermissionKey;
  allowAnyBilling?: boolean;
}) {
  const { activeRole, currentUser, hasPermission, isHydrated } = useTenant();
  const router = useRouter();

  const isAllowed = (() => {
    if (canViewFinancials(activeRole)) return true;
    if (activeRole === 'ASSOCIATE_ADMIN') {
      // Let DashboardShell render AssociateAccessScreen if permission is missing
      if (allowAnyBilling && hasAnyAssociateBillingPermission(currentUser)) return true;
      if (associatePermission && hasPermission(associatePermission)) return true;
      return true;
    }
    return false;
  })();

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAllowed) {
      router.replace('/dashboard');
    }
  }, [isHydrated, isAllowed, router]);

  if (!isHydrated || !isAllowed) {
    return null;
  }

  return <>{children}</>;
}
