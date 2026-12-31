import { Link } from 'react-router-dom';
import { LogOut, ShieldAlert, UserX } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { getAssociateFirstAllowedRoute } from '../../lib/types';

interface AssociateAccessScreenProps {
  mode: 'ACCESS_DENIED' | 'ACCOUNT_DEACTIVATED';
  blockedPath?: string;
  scope?: 'PLATFORM' | 'CAMPUS';
}

export function AssociateAccessScreen({
  mode,
  blockedPath,
  scope = 'PLATFORM',
}: AssociateAccessScreenProps) {
  const { currentUser, logout } = useTenant();
  const isCampus = scope === 'CAMPUS';

  if (mode === 'ACCOUNT_DEACTIVATED') {
    return (
      <div className="mx-auto max-w-lg py-16">
        <div className="identity-card rounded-2xl border border-amber-200 p-8 text-center dark:border-amber-500/35">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
            <UserX className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#060B23] dark:text-[#F8FAFC]">
            Account Deactivated
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#A3B3D3]">
            Your {isCampus ? 'School Associate Admin' : 'Associate Admin'} account
            {currentUser?.email ? ` (${currentUser.email})` : ''} has been deactivated by the{' '}
            {isCampus ? 'School Principal' : 'Platform Super Admin'}. You cannot access dashboard
            modules until your account is reactivated.
          </p>
          <button
            type="button"
            onClick={logout}
            className="identity-btn-primary mt-6 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const firstAllowedRoute = isCampus
    ? '/dashboard'
    : getAssociateFirstAllowedRoute(currentUser?.associatePermissions);
  const hasAnyAllowedModule = firstAllowedRoute !== '/login';

  return (
    <div className="mx-auto max-w-lg py-16">
      <div className="identity-card rounded-2xl border border-rose-200 p-8 text-center dark:border-rose-500/35">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-[#060B23] dark:text-[#F8FAFC]">
          Access Denied
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-[#A3B3D3]">
          Your {isCampus ? 'School Associate Admin' : 'Associate Admin'} role does not include
          permission to open{' '}
          <span className="font-semibold text-[#060B23] dark:text-white">
            {blockedPath || 'this module'}
          </span>
          . Contact the {isCampus ? 'School Principal' : 'Platform Super Admin'} if you need access
          enabled.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {hasAnyAllowedModule ? (
            <Link
              to={firstAllowedRoute}
              className="identity-btn-primary inline-flex min-h-[42px] items-center justify-center rounded-xl px-5 text-sm font-semibold"
            >
              {isCampus ? 'Return to Dashboard' : 'Go to Permitted Module'}
            </Link>
          ) : (
            <button
              type="button"
              onClick={logout}
              className="identity-btn-primary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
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
