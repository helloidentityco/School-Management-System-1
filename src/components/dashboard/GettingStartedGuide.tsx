import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Sparkles,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { getTrialDaysRemaining } from '../../lib/types';
import {
  ONBOARDING_PREFS_EVENT,
  OnboardingPrefsMap,
  SchoolOnboardingPref,
  evaluateOnboardingSteps,
  readOnboardingPrefs,
  writeOnboardingPrefs,
} from '../../lib/onboarding-utils';

/**
 * Guided Onboarding Checklist & Next-Step Guide strictly for School Admin / Principal
 * (`SCHOOL_ADMIN`) accounts. Reuses `evaluateOnboardingSteps` so progress stays synced
 * with `OnboardingNextStepBar`. Persists per-school collapse/dismiss preferences under
 * `identity_onboarding_prefs_v1` (separate from `educore_saas_phase1_state_v1`).
 */
export function GettingStartedGuide() {
  const {
    activeRole,
    activeSchool,
    activeBranches,
    activeStaffMembers,
    activeStudents,
    activeFeeSlips,
    classSectionsBySchool,
  } = useTenant();

  const [prefsBySchool, setPrefsBySchool] = useState<OnboardingPrefsMap>(() =>
    readOnboardingPrefs()
  );

  // Sync preferences when active school changes or preferences update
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

  const currentPref = prefsBySchool[activeSchool.id] ?? {};
  const isCollapsed = Boolean(currentPref.collapsed);
  const isDismissed = Boolean(currentPref.dismissed);

  const updatePref = (patch: Partial<SchoolOnboardingPref>) => {
    const latest = readOnboardingPrefs();
    const next: OnboardingPrefsMap = {
      ...latest,
      [activeSchool.id]: {
        ...prefsBySchool[activeSchool.id],
        ...latest[activeSchool.id],
        ...patch,
      },
    };
    setPrefsBySchool(next);
    writeOnboardingPrefs(next);
  };

  const { steps, totalSteps, completedCount, allComplete, progressPercent, nextStep } =
    useMemo(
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

  // Strict RBAC guard: never render for Super Admin, Staff Admin, Teacher, Student/Parent, or Driver.
  if (activeRole !== 'SCHOOL_ADMIN') {
    return null;
  }

  const isTrial = activeSchool.subscriptionStatus === 'trial';
  const trialDaysLeft = isTrial ? getTrialDaysRemaining(activeSchool.trialEndsAt) : 0;

  // Permanently dismissed after completion, or hidden while admin dismissed incomplete guide
  if (isDismissed) {
    if (allComplete) return null;
    return (
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => updatePref({ dismissed: false, collapsed: false })}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-white px-3 text-xs font-semibold text-[#0023BC] transition-colors hover:bg-[#EEF2FF] dark:border-slate-700 dark:bg-slate-900 dark:text-[#B8F00F] dark:hover:bg-slate-800"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>
            Resume Setup Guide ({completedCount} / {totalSteps})
          </span>
        </button>
      </div>
    );
  }

  // Clean compact completion state when all 5 steps are done
  if (allComplete) {
    return (
      <section
        aria-label="Onboarding setup complete"
        className="rounded-xl border border-emerald-200 bg-white px-4 py-3.5 sm:px-5 dark:border-emerald-500/30 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold text-[#000000] dark:text-white">
                Setup Complete!
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All {totalSteps} onboarding steps are configured for {activeSchool.name}.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => updatePref({ dismissed: true })}
            className="inline-flex min-h-[40px] sm:min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <X className="h-3.5 w-3.5 shrink-0" />
            <span>Dismiss</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Getting Started onboarding checklist"
      className="overflow-hidden rounded-xl border border-[#C7D2FE] bg-white dark:border-slate-700 dark:bg-slate-900"
    >
      {/* Header & Progress */}
      <div className="border-b border-[#D4D8E8] bg-[#F4F6FC] px-4 py-3.5 sm:px-5 dark:border-slate-700 dark:bg-slate-800/70">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-sm font-bold text-[#000000] dark:text-white">
                Getting Started — Next Steps
              </h2>
              <span className="inline-flex items-center rounded-md bg-[#EEF2FF] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0023BC] ring-1 ring-inset ring-[#C7D2FE] tabular-nums whitespace-nowrap dark:bg-[#0023BC]/25 dark:text-[#B8F00F] dark:ring-[#0023BC]/40">
                {completedCount} / {totalSteps} Completed
              </span>
              {isTrial && (
                <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200 whitespace-nowrap dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
                  7-Day Trial{trialDaysLeft > 0 ? ` · ${trialDaysLeft}d left` : ''}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Complete these quick setup steps to get {activeSchool.name} ready for daily
              attendance, classes, and payroll.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => updatePref({ collapsed: !isCollapsed })}
              aria-expanded={!isCollapsed}
              className="inline-flex min-h-[40px] sm:min-h-[32px] items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isCollapsed ? (
                <>
                  <span>Expand</span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                </>
              ) : (
                <>
                  <span>Hide</span>
                  <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => updatePref({ dismissed: true })}
              aria-label="Dismiss setup guide"
              title="Dismiss setup guide (you can resume anytime)"
              className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#000000] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Live Progress Bar */}
        <div
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Onboarding progress"
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
        >
          <div
            className="h-full rounded-full bg-[#0023BC] transition-[width] duration-300 dark:bg-[#B8F00F]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Highlighted Next Step CTA (always visible even when collapsed) */}
        {nextStep && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[#C7D2FE] bg-white px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0023BC] text-[#B8F00F]">
                <nextStep.icon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0023BC] dark:text-[#B8F00F]">
                  Next Step
                </p>
                <p className="truncate text-xs font-bold text-[#000000] dark:text-white">
                  {nextStep.title}
                </p>
              </div>
            </div>

            <Link
              to={nextStep.to}
              className="inline-flex min-h-[40px] sm:min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
            >
              <span>{nextStep.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        )}
      </div>

      {/* Expandable Checklist Body */}
      {!isCollapsed && (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {steps.map((step, index) => {
            const isCurrentNext = nextStep?.id === step.id;
            const StepIcon = step.icon;

            return (
              <li
                key={step.id}
                className={`flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 ${
                  isCurrentNext
                    ? 'bg-[#EEF2FF]/60 dark:bg-[#0023BC]/10'
                    : step.completed
                    ? 'bg-white dark:bg-slate-900'
                    : 'bg-white/60 dark:bg-slate-900/80'
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 shrink-0">
                    {step.completed ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                    ) : isCurrentNext ? (
                      <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#0023BC] text-[10px] font-bold text-white dark:bg-[#B8F00F] dark:text-[#000000]">
                        {index + 1}
                      </span>
                    ) : (
                      <Circle className="h-4.5 w-4.5 text-slate-300 dark:text-slate-600" />
                    )}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-bold ${
                          step.completed
                            ? 'text-slate-500 line-through decoration-slate-300 dark:text-slate-400'
                            : 'text-[#000000] dark:text-white'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span
                        className={`font-mono text-[10px] font-semibold tabular-nums ${
                          step.completed
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {step.meta}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {step.description}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center pl-7 sm:pl-0">
                  <Link
                    to={step.to}
                    className={`inline-flex min-h-[40px] sm:min-h-[32px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                      step.completed
                        ? 'border border-[#D4D8E8] bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                        : isCurrentNext
                        ? 'bg-[#B8F00F] text-[#000000] hover:bg-[#A6DB09]'
                        : 'border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC] hover:bg-[#dfe7ff] dark:border-slate-700 dark:bg-slate-800 dark:text-[#B8F00F] dark:hover:bg-slate-700'
                    }`}
                  >
                    <StepIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{step.completed ? 'Open' : step.ctaLabel}</span>
                    {!step.completed && <ArrowRight className="h-3 w-3 shrink-0" />}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
