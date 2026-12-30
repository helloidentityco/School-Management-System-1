'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  RotateCcw,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { canViewSubscriptionBanner, getCountdownParts } from '../../lib/types';

export interface TrialStatusBannerProps {
  /** True when rendered on Super Admin platform/billing routes (/dashboard/billing, /dashboard/subscription, /dashboard/schools). */
  isPlatformContext?: boolean;
  /** Optional explicit opt-in to display the banner to STAFF_ADMIN (defaults to false). */
  allowStaffAdmin?: boolean;
}

export function TrialStatusBanner({
  isPlatformContext = false,
  allowStaffAdmin = false,
}: TrialStatusBannerProps) {
  const {
    activeSchool,
    activeRole,
    isHydrated,
    markTrialExpired,
    resetSchoolTrial,
  } = useTenant();

  const canShowBanner = canViewSubscriptionBanner(activeRole, {
    isPlatformContext,
    allowStaffAdmin,
  });
  const isSuperAdmin = activeRole === 'SUPER_ADMIN';

  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    if (!canShowBanner || isSuperAdmin) return;
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [canShowBanner, isSuperAdmin]);

  const countdown = getCountdownParts(activeSchool.trialEndsAt, nowMs ?? 0);

  // Auto-transition trial -> expired when clock passes trialEndsAt (admin/billing viewers only)
  useEffect(() => {
    if (!isHydrated || nowMs === null || !canShowBanner) return;
    if (activeSchool.subscriptionStatus === 'trial' && countdown.isExpired) {
      markTrialExpired(activeSchool.id, true);
    }
  }, [
    isHydrated,
    nowMs,
    canShowBanner,
    activeSchool.id,
    activeSchool.subscriptionStatus,
    countdown.isExpired,
    markTrialExpired,
  ]);

  if (!canShowBanner) {
    return null;
  }

  // Strictly prioritize SUPER_ADMIN before checking activeSchool.subscriptionStatus
  // so Super Admin never sees active school name, trial countdowns, "Left in Free Trial", or "Simulate Expiry".
  if (isSuperAdmin) {
    return (
      <div className="print:hidden border-b border-[#1E3A8A] bg-[#0B1E5B] px-4 py-2 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-white">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#B8F00F] px-2.5 py-0.5 text-[11px] font-bold text-[#0F172A] whitespace-nowrap">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F172A]" />
              <span>Full A-to-Z Access</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/dashboard/billing"
              className="inline-flex min-h-[36px] sm:min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3 text-xs font-semibold text-white ring-1 ring-inset ring-white/20 shadow-xs transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F00F]/60 whitespace-nowrap"
            >
              <CreditCard className="h-3.5 w-3.5 shrink-0 text-white" />
              <span>Subscription Plans</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const effectiveStatus =
    activeSchool.subscriptionStatus === 'trial' && countdown.isExpired
      ? 'expired'
      : activeSchool.subscriptionStatus;

  if (effectiveStatus === 'active') {
    return (
      <div className="print:hidden border-b border-[#D4D8E8] bg-[#EEF2FF] px-4 py-2 dark:border-[#253675] dark:bg-[#101C42] lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-[#0F172A] dark:text-white">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#B8F00F] px-2.5 py-0.5 text-[11px] font-bold text-[#0F172A] whitespace-nowrap">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F172A]" />
              <span>Active Plan</span>
            </span>
            <span className="shrink-0 whitespace-nowrap font-semibold text-[#0F172A] dark:text-white">
              {activeSchool.planName}
            </span>
            {activeSchool.billingCycle && (
              <span className="shrink-0 whitespace-nowrap font-medium text-[#0023BC] dark:text-[#C7D2FE]">
                · {activeSchool.billingCycle === 'yearly' ? 'Yearly Billing' : 'Monthly Billing'}
              </span>
            )}
            <span
              title={activeSchool.name}
              className="hidden min-w-0 truncate sm:inline text-slate-600 dark:text-slate-300"
            >
              · {activeSchool.name}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/dashboard/billing"
              className="inline-flex min-h-[36px] sm:min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#001882] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35 dark:bg-[#0023BC] dark:text-white dark:hover:bg-[#001882] whitespace-nowrap"
            >
              <CreditCard className="h-3.5 w-3.5 shrink-0 text-white" />
              <span>Subscription Plans</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (effectiveStatus === 'expired') {
    return (
      <div
        role="alert"
        className="print:hidden border-b border-rose-200 bg-[#FEF2F2] px-4 py-2.5 dark:border-rose-500/40 dark:bg-[#33161D] lg:px-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1 text-[#0F172A] dark:text-rose-100">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-rose-500 whitespace-nowrap">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>Trial Expired</span>
            </span>
            <span
              aria-label="Expired countdown timer"
              className="shrink-0 rounded-md border border-rose-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-700 tabular-nums dark:border-rose-500/40 dark:bg-[#210D12] dark:text-rose-200"
            >
              00d : 00h : 00m : 00s
            </span>
            <span className="inline-flex min-w-0 max-w-full flex-wrap items-center gap-1 text-[#0F172A] dark:text-rose-100">
              <span>Select a Subscription Plan for</span>
              <span title={activeSchool.name} className="min-w-0 max-w-[200px] sm:max-w-[260px] truncate font-semibold">
                {activeSchool.name}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap shrink-0 items-center gap-2">
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => resetSchoolTrial(activeSchool.id)}
                className="inline-flex min-h-[36px] sm:min-h-[32px] shrink-0 items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-[11px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F4F6FC] dark:border-rose-400/40 dark:bg-[#421C26] dark:text-white dark:hover:bg-[#522430] whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3 shrink-0" />
                <span>Reset 7-Day Trial</span>
              </button>
            )}
            <Link
              href="/dashboard/billing"
              className="inline-flex min-h-[36px] sm:min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#001882] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35 dark:bg-[#0023BC] dark:text-white dark:hover:bg-[#001882] whitespace-nowrap"
            >
              <CreditCard className="h-3.5 w-3.5 shrink-0 text-white" />
              <span>Subscription Plans</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Active 7-Day Trial State
  const daysWord = countdown.daysLeftCeil === 1 ? 'Day' : 'Days';

  return (
    <div className="print:hidden border-b border-[#D9F285] bg-[#F7FCE6] px-4 py-2 dark:border-[#3A5A2A] dark:bg-[#192817] lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1 text-[#0F172A] dark:text-slate-100">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#B8F00F] px-2.5 py-0.5 text-[11px] font-bold text-[#0F172A] whitespace-nowrap">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#0F172A]" />
            <span className="tabular-nums">
              {nowMs === null ? '--' : countdown.daysLeftCeil} {daysWord} Left in Free Trial
            </span>
          </span>

          <span
            aria-label="Live trial countdown timer"
            className="shrink-0 rounded-md border border-[#D4D8E8] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0023BC] tabular-nums dark:border-[#355228] dark:bg-[#0F1A10] dark:text-[#B8F00F]"
          >
            {nowMs === null ? '--d : --h : --m : --s' : countdown.formatted}
          </span>

          <span
            title={`${activeSchool.name} · Upgrade anytime with zero data loss`}
            className="hidden min-w-0 truncate md:inline text-[#0F172A]/85 dark:text-slate-200"
          >
            {activeSchool.name} · Upgrade anytime with zero data loss
          </span>
        </div>

        <div className="flex flex-wrap shrink-0 items-center gap-2">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => markTrialExpired(activeSchool.id)}
              title="Demo helper: simulate trial expiry immediately"
              className="hidden sm:inline-flex min-h-[32px] shrink-0 items-center rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-[11px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F4F6FC] dark:border-[#3E5C31] dark:bg-[#1E311B] dark:text-slate-100 dark:hover:bg-[#274024] whitespace-nowrap"
            >
              Simulate Expiry
            </button>
          )}
          <Link
            href="/dashboard/billing"
            className="inline-flex min-h-[36px] sm:min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#001882] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35 dark:bg-[#0023BC] dark:text-white dark:hover:bg-[#001882] whitespace-nowrap"
          >
            <CreditCard className="h-3.5 w-3.5 shrink-0 text-white" />
            <span>Subscription Plans</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
