'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, CheckCircle2, LayoutDashboard, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  ONBOARDING_PREFS_EVENT,
  OnboardingPrefsMap,
  evaluateOnboardingSteps,
  normalizeDashboardPath,
  readOnboardingPrefs,
} from '../../lib/onboarding-utils';

/**
 * Non-blocking floating "Step Complete -> Next Step" bar shown exclusively to
 * `SCHOOL_ADMIN` accounts on the 5 onboarding module routes whenever the current
 * step finishes (or is already complete while remaining steps are still pending).
 * Positioned above the floating AI assistant on mobile/tablet to prevent overlap.
 */
export function OnboardingNextStepBar() {
  const {
    activeRole,
    activeSchool,
    activeBranches,
    activeStaffMembers,
    activeStudents,
    activeFeeSlips,
    classSectionsBySchool,
  } = useTenant();
  const pathname = usePathname() ?? '/dashboard';

  const [prefsBySchool, setPrefsBySchool] = useState<OnboardingPrefsMap>({});
  // Session-local visit dismissals (never mutates identity_onboarding_prefs_v1)
  const [dismissedVisitKeys, setDismissedVisitKeys] = useState<Record<string, boolean>>({});
  // Tracks whether the current visit started with the step/setup still incomplete
  const visitBaselineRef = useRef<
    Map<string, { stepWasComplete: boolean; allWereComplete: boolean }>
  >(new Map());

  // Sync prefs when GettingStartedGuide updates localStorage or another tab writes
  useEffect(() => {
    const sync = () => setPrefsBySchool(readOnboardingPrefs());
    sync();
    window.addEventListener(ONBOARDING_PREFS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(ONBOARDING_PREFS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [activeSchool.id]);

  const evaluation = useMemo(
    () =>
      evaluateOnboardingSteps({
        activeSchool,
        branchesCount: activeBranches.length,
        staffCount: activeStaffMembers.length,
        studentsCount: activeStudents.length,
        feeSlipsCount: activeFeeSlips.length,
        classSectionsBySchool,
      }),
    [
      activeSchool,
      activeBranches.length,
      activeStaffMembers.length,
      activeStudents.length,
      activeFeeSlips.length,
      classSectionsBySchool,
    ]
  );

  const normalizedPath = normalizeDashboardPath(pathname);
  const currentStep = useMemo(
    () => evaluation.steps.find((step) => normalizeDashboardPath(step.to) === normalizedPath) ?? null,
    [evaluation.steps, normalizedPath]
  );

  const visitKey = currentStep ? `${activeSchool.id}::${currentStep.id}` : null;

  // Record baseline when entering a new school+route visit so post-completion visits stay quiet
  useEffect(() => {
    if (!visitKey || !currentStep) return;
    if (!visitBaselineRef.current.has(visitKey)) {
      visitBaselineRef.current.set(visitKey, {
        stepWasComplete: currentStep.completed,
        allWereComplete: evaluation.allComplete,
      });
    }
  }, [visitKey, currentStep, evaluation.allComplete]);

  // Reset visit-local state when leaving an onboarding route so revisiting reflects fresh context
  useEffect(() => {
    if (visitKey) return;
    visitBaselineRef.current.clear();
  }, [visitKey]);

  // Strict RBAC guard: only School Admin / Principal, and respect permanent dismiss
  if (activeRole !== 'SCHOOL_ADMIN') {
    return null;
  }

  const isGuideDismissed = Boolean(prefsBySchool[activeSchool.id]?.dismissed);
  if (isGuideDismissed || !currentStep || !visitKey) {
    return null;
  }

  if (dismissedVisitKeys[visitKey]) {
    return null;
  }

  // Only display when the current step is complete
  if (!currentStep.completed) {
    return null;
  }

  const baseline = visitBaselineRef.current.get(visitKey);
  const justCompletedAll = evaluation.allComplete && baseline && !baseline.allWereComplete;

  // Stay quiet if all 5 steps were already complete before entering this route
  if (evaluation.allComplete && !justCompletedAll) {
    return null;
  }

  const handleDismissVisit = () => {
    setDismissedVisitKeys((prev) => ({ ...prev, [visitKey]: true }));
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="print:hidden fixed inset-x-3 bottom-[76px] z-30 mx-auto max-w-xl rounded-xl border border-[#C7D2FE] bg-white p-3 shadow-lg shadow-slate-900/15 lg:bottom-5 lg:left-1/2 lg:right-auto lg:w-max lg:max-w-[calc(100vw-280px)] lg:-translate-x-1/2 lg:px-4 lg:py-2.5 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/45"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 sm:mt-0 dark:bg-emerald-500/15 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
          </span>

          <div className="min-w-0">
            {evaluation.allComplete ? (
              <p className="text-xs font-bold text-[#000000] dark:text-white">
                All {evaluation.totalSteps} Setup Steps Complete!
              </p>
            ) : (
              <p className="text-xs font-bold text-[#000000] dark:text-white">
                <span>Step {currentStep.stepNumber} Complete!</span>
                {evaluation.nextStep && (
                  <span className="font-semibold text-[#0023BC] dark:text-[#B8F00F]">
                    {' '}
                    Next: {evaluation.nextStep.title}
                  </span>
                )}
              </p>
            )}
            <p className="mt-0.5 font-mono text-[10px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              {evaluation.completedCount} / {evaluation.totalSteps} Completed · Stay here to add
              more or continue when ready
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-nowrap">
          {!evaluation.allComplete && evaluation.nextStep && (
            <Link
              href={evaluation.nextStep.to}
              className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-lg bg-[#0023BC] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
            >
              <span>Continue to Next Step</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          )}

          <Link
            href="/dashboard"
            className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
            <span>Back to Overview</span>
          </Link>

          <button
            type="button"
            onClick={handleDismissVisit}
            aria-label="Dismiss next step bar"
            title="Dismiss for this visit"
            className="inline-flex h-10 w-10 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#000000] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
