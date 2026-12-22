import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  RotateCcw,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { getCountdownParts } from '../../lib/types';

export function TrialStatusBanner() {
  const {
    activeSchool,
    activeRole,
    markTrialExpired,
    resetSchoolTrial,
  } = useTenant();

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const countdown = getCountdownParts(activeSchool.trialEndsAt, nowMs);
  const canManageBilling = activeRole === 'SUPER_ADMIN' || activeRole === 'SCHOOL_ADMIN';
  const isSuperAdmin = activeRole === 'SUPER_ADMIN';

  // Auto-transition trial -> expired when clock passes trialEndsAt
  useEffect(() => {
    if (activeSchool.subscriptionStatus === 'trial' && countdown.isExpired) {
      markTrialExpired(activeSchool.id, true);
    }
  }, [activeSchool.id, activeSchool.subscriptionStatus, countdown.isExpired, markTrialExpired]);

  const effectiveStatus =
    activeSchool.subscriptionStatus === 'trial' && countdown.isExpired
      ? 'expired'
      : activeSchool.subscriptionStatus;

  if (effectiveStatus === 'active') {
    return (
      <div className="border-b border-emerald-200/70 bg-emerald-50/50 px-4 py-2 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-emerald-950">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span className="font-semibold">
              Active Plan: {activeSchool.planName}
            </span>
            {activeSchool.billingCycle && (
              <span className="text-emerald-700">
                · {activeSchool.billingCycle === 'yearly' ? 'Yearly Billing' : 'Monthly Billing'}
              </span>
            )}
            <span className="hidden sm:inline text-emerald-700/80">
              · {activeSchool.name}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canManageBilling ? (
              <Link
                to="/dashboard/billing"
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-emerald-300/80 bg-white px-2.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-50 whitespace-nowrap"
              >
                <CreditCard className="h-3.5 w-3.5 text-emerald-600" />
                <span>Subscription Plans</span>
              </Link>
            ) : (
              <span className="text-[11px] text-emerald-700">Managed by School Admin</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (effectiveStatus === 'expired') {
    return (
      <div
        role="alert"
        className="border-b border-rose-200 bg-rose-50/90 px-4 py-2.5 lg:px-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-rose-950">
            <span className="inline-flex items-center gap-1.5 font-semibold text-rose-800">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>Trial Expired</span>
            </span>
            <span
              aria-label="Expired countdown timer"
              className="rounded-md border border-rose-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-700 tabular-nums"
            >
              00d : 00h : 00m : 00s
            </span>
            <span className="text-rose-900/90">
              Select a Subscription Plan to continue full operations for{' '}
              <span className="font-semibold">{activeSchool.name}</span>.
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canManageBilling && (
              <>
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => resetSchoolTrial(activeSchool.id)}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-rose-200 bg-white/80 px-2.5 text-[11px] font-medium text-rose-800 transition-colors hover:bg-white whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset 7-Day Trial</span>
                  </button>
                )}
                <Link
                  to="/dashboard/billing"
                  className="inline-flex h-7 items-center gap-1.5 rounded-md bg-rose-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-rose-700 whitespace-nowrap"
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  <span>Subscription Plans</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Active 7-Day Trial State
  const daysWord = countdown.daysLeftCeil === 1 ? 'Day' : 'Days';

  return (
    <div className="border-b border-amber-200/80 bg-amber-50/80 px-4 py-2 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-amber-950">
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-900">
            <Clock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span className="tabular-nums">
              {countdown.daysLeftCeil} {daysWord} Left in Free Trial
            </span>
          </span>

          <span
            aria-label="Live trial countdown timer"
            className="rounded-md border border-amber-300/80 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-900 tabular-nums"
          >
            {countdown.formatted}
          </span>

          <span className="hidden md:inline text-amber-800/90">
            {activeSchool.name} · Upgrade anytime with zero data loss
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canManageBilling ? (
            <>
              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={() => markTrialExpired(activeSchool.id)}
                  title="Demo helper: simulate trial expiry immediately"
                  className="hidden sm:inline-flex h-7 items-center rounded-md border border-amber-300/70 bg-amber-100/60 px-2 text-[11px] font-medium text-amber-900 transition-colors hover:bg-amber-100 whitespace-nowrap"
                >
                  Simulate Expiry
                </button>
              )}
              <Link
                to="/dashboard/billing"
                className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[#0023BC] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>Subscription Plans</span>
              </Link>
            </>
          ) : (
            <Link
              to="/dashboard"
              className="text-[11px] font-medium text-amber-800 hover:underline whitespace-nowrap"
            >
              Trial active · Managed by Admin
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
