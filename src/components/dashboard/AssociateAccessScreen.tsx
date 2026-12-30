'use client';

import Link from 'next/link';
import { LogOut, ShieldAlert, UserX } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { getAssociateFirstAllowedRoute } from '../../lib/types';

interface AssociateAccessScreenProps {
  mode: 'ACCESS_DENIED' | 'ACCOUNT_DEACTIVATED';
  blockedPath?: string;
}

export function AssociateAccessScreen({
  mode,
  blockedPath,
}: AssociateAccessScreenProps) {
  const { currentUser, logout } = useTenant();

  if (mode === 'ACCOUNT_DEACTIVATED') {
    return (
      <div className="mx-auto max-w-lg py-16">
        <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <UserX className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">Account Deactivated</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your Associate Admin account
            {currentUser?.email ? ` (${currentUser.email})` : ''} has been deactivated by the
            Platform Super Admin. You cannot access dashboard modules until your account is
            reactivated.
          </p>
          <button
            type="button"
            onClick={logout}
            className="mt-6 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const firstAllowedRoute = getAssociateFirstAllowedRoute(
    currentUser?.associatePermissions
  );
  const hasAnyAllowedModule = firstAllowedRoute !== '/login';

  return (
    <div className="mx-auto max-w-lg py-16">
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">Access Denied</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your Associate Admin role does not include permission to open{' '}
          <span className="font-semibold text-slate-900">
            {blockedPath || 'this module'}
          </span>
          . Contact the Platform Super Admin if you need access enabled.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {hasAnyAllowedModule ? (
            <Link
              href={firstAllowedRoute}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-blue-900 px-5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              Go to Permitted Module
            </Link>
          ) : (
            <button
              type="button"
              onClick={logout}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
