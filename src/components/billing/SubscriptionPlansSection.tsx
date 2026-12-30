'use client';

import { useState } from 'react';
import {
  Building2,
  Check,
  Crown,
  GitBranch,
  Globe,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  BillingCycle,
  PLATFORM_MODULES,
  SubscriptionPlan,
  canCreateBranch,
  formatPKR,
  resolveSchoolPlan,
} from '../../lib/types';

interface SubscriptionPlansSectionProps {
  onPlanActivated?: () => void;
  compact?: boolean;
}

export function SubscriptionPlansSection({
  onPlanActivated,
  compact = false,
}: SubscriptionPlansSectionProps) {
  const { activeSchool, parentSchool, activePlans, plans, activateSubscriptionPlan } =
    useTenant();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    activeSchool.billingCycle ?? 'yearly'
  );

  const isMain = canCreateBranch(activeSchool);
  const isTrial = activeSchool.subscriptionStatus === 'trial';
  const isExpired = activeSchool.subscriptionStatus === 'expired';
  const isActive = activeSchool.subscriptionStatus === 'active';
  const currentResolvedPlan = resolveSchoolPlan(activeSchool, plans);

  const handleActivate = (plan: SubscriptionPlan) => {
    activateSubscriptionPlan(activeSchool.id, plan.id, billingCycle);
    onPlanActivated?.();
  };

  const isCurrentActivePlan = (plan: SubscriptionPlan) => {
    if (!isActive) return false;
    const matchesPlan =
      currentResolvedPlan?.id === plan.id ||
      activeSchool.planName.toLowerCase() === plan.name.toLowerCase();
    if (!matchesPlan) return false;
    if (activeSchool.billingCycle && activeSchool.billingCycle !== billingCycle) {
      return false;
    }
    return true;
  };

  const displayPlans = activePlans.length > 0 ? activePlans : plans;

  return (
    <div className="space-y-6">
      {/* Top Status & Billing Cycle Toggle */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#D4D8E8] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isTrial
                  ? 'bg-[#EEF2FF] text-[#0023BC]'
                  : isExpired
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isTrial
                ? '7-Day Free Trial Active'
                : isExpired
                ? 'Trial Expired — Activation Required'
                : `Active Plan: ${activeSchool.planName}`}
            </span>
            <span className="text-xs text-[#64748B]">
              Campus:{' '}
              <strong className="font-semibold text-[#000000]">
                {activeSchool.name}
              </strong>{' '}
              {!isMain && parentSchool ? `(Branch of ${parentSchool.name})` : '(Main School)'}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#64748B]">
            Choose a tier suited for single-campus academies or upgrade to Multi-Branch for
            multi-campus branch provisioning and full website access.
          </p>
        </div>

        {/* Billing Cycle Toggle */}
        <div className="inline-flex items-center self-start rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-1">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              billingCycle === 'monthly'
                ? 'bg-white text-[#000000] shadow-sm'
                : 'text-[#64748B] hover:text-[#000000]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('yearly')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              billingCycle === 'yearly'
                ? 'bg-white text-[#000000] shadow-sm'
                : 'text-[#64748B] hover:text-[#000000]'
            }`}
          >
            Yearly
            <span className="rounded-full bg-[#B8F00F] px-1.5 py-0.5 text-[10px] font-bold text-[#000000]">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          compact
            ? 'lg:grid-cols-3'
            : displayPlans.length >= 4
            ? 'md:grid-cols-2 xl:grid-cols-4'
            : 'md:grid-cols-3'
        }`}
      >
        {displayPlans.map((plan) => {
          const price =
            billingCycle === 'yearly' ? plan.yearlyMonthlyPrice : plan.monthlyPrice;
          const isPopular = Boolean(plan.recommended);
          const isCurrent = isCurrentActivePlan(plan);

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border bg-white p-6 transition ${
                isPopular
                  ? 'border-[#0023BC] ring-2 ring-[#0023BC]/15 shadow-lg shadow-[#0023BC]/10'
                  : 'border-[#D4D8E8] hover:border-[#0023BC]/50 hover:shadow-md'
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-[#B8F00F] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#000000] shadow-sm">
                  <Crown className="h-3 w-3" />
                  Most Popular
                </div>
              )}

              <div className="mb-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-[#000000]">{plan.name}</h3>
                  <span className="rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-semibold text-[#0023BC]">
                    {plan.audience}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                  {plan.description}
                </p>
              </div>

              {/* Price */}
              <div className="mb-5 flex flex-wrap items-baseline gap-1.5 border-b border-[#D4D8E8] pb-5">
                <span className="text-2xl font-extrabold tracking-tight tabular-nums text-[#000000]">
                  {formatPKR(price)}
                </span>
                <span className="text-xs font-medium text-[#64748B]">
                  / campus / month
                </span>
                {billingCycle === 'yearly' && (
                  <span className="ml-auto text-[11px] font-medium tabular-nums text-emerald-700">
                    Billed yearly ({formatPKR(price * 12)})
                  </span>
                )}
              </div>

              {/* Core Limits */}
              <div className="mb-5 space-y-2.5 rounded-xl bg-[#F4F6FC] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#64748B]">
                    <Users className="h-3.5 w-3.5 text-[#0023BC]" />
                    Students Capacity
                  </span>
                  <span className="font-semibold text-[#000000]">
                    {plan.maxStudentsLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#64748B]">
                    <Building2 className="h-3.5 w-3.5 text-[#0023BC]" />
                    Staff / HR Seats
                  </span>
                  <span className="font-semibold text-[#000000]">
                    {plan.maxStaffLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#64748B]">
                    <GitBranch className="h-3.5 w-3.5 text-[#0023BC]" />
                    Branch Hierarchy
                  </span>
                  <span
                    className={`font-semibold ${
                      plan.multiBranchEnabled ? 'text-emerald-700' : 'text-[#000000]'
                    }`}
                  >
                    {plan.multiBranchEnabled ? 'Multi-Branch' : '0 Branches'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#64748B]">
                    <Globe className="h-3.5 w-3.5 text-[#0023BC]" />
                    Website Access
                  </span>
                  <span
                    className={`font-semibold ${
                      plan.fullWebsiteAccess ? 'text-emerald-700' : 'text-[#64748B]'
                    }`}
                  >
                    {plan.fullWebsiteAccess ? 'Full Website Access' : 'Core Dashboard'}
                  </span>
                </div>
              </div>

              {/* Feature List */}
              <ul className="mb-6 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-xs text-[#000000]"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[#0023BC]">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                    <span className="leading-snug">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <button
                type="button"
                disabled={isCurrent}
                onClick={() => handleActivate(plan)}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  isCurrent
                    ? 'cursor-default border border-emerald-200 bg-emerald-50 text-emerald-700'
                    : isPopular
                    ? 'bg-[#0023BC] text-white shadow-sm hover:bg-[#001B91]'
                    : 'border border-[#D4D8E8] bg-[#F4F6FC] text-[#000000] hover:border-[#0023BC] hover:bg-[#EEF2FF]'
                }`}
              >
                {isCurrent ? (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    Current Active Plan
                  </>
                ) : (
                  <>
                    {isExpired ? 'Activate Plan Now' : `Select ${plan.name}`}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Comparison Matrix (full page mode) */}
      {!compact && (
        <div className="overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white">
          <div className="border-b border-[#D4D8E8] bg-[#F4F6FC] px-5 py-3.5">
            <h4 className="text-sm font-bold text-[#000000]">
              Plan Capability & Module Comparison Matrix
            </h4>
            <p className="text-xs text-[#64748B]">
              Strict 2-level hierarchy: Level 1 Main Schools on Multi-Branch tiers can
              provision Level 2 Branches; Branches never create sub-branches.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#D4D8E8] bg-white text-[#64748B]">
                  <th className="px-5 py-3 font-semibold">Platform Capability / Module</th>
                  {displayPlans.map((plan) => (
                    <th key={plan.id} className="px-5 py-3 font-semibold text-[#000000]">
                      {plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4D8E8] text-[#000000]">
                <tr>
                  <td className="px-5 py-3 font-medium">Students Capacity</td>
                  {displayPlans.map((plan) => (
                    <td key={plan.id} className="px-5 py-3 tabular-nums">
                      {plan.maxStudentsLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium">Multi-Branch Creation (Level 2)</td>
                  {displayPlans.map((plan) => (
                    <td key={plan.id} className="px-5 py-3">
                      {plan.multiBranchEnabled ? (
                        <span className="font-semibold text-emerald-700">
                          {plan.branchAllowanceLabel}
                        </span>
                      ) : (
                        <span className="text-[#64748B]">Single Campus Only (0 Branches)</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium">Full Website & Custom Portal</td>
                  {displayPlans.map((plan) => (
                    <td key={plan.id} className="px-5 py-3">
                      {plan.fullWebsiteAccess ? (
                        <span className="font-semibold text-emerald-700">Included</span>
                      ) : (
                        <span className="text-[#64748B]">Core Dashboard Only</span>
                      )}
                    </td>
                  ))}
                </tr>
                {PLATFORM_MODULES.filter((m) =>
                  ['lesson-plans', 'employee-attendance', 'leaves', 'marks', 'homework'].includes(
                    m.id
                  )
                ).map((mod) => (
                  <tr key={mod.id}>
                    <td className="px-5 py-3 font-medium">{mod.label}</td>
                    {displayPlans.map((plan) => {
                      const included = plan.includedModules.includes(mod.id);
                      return (
                        <td key={plan.id} className="px-5 py-3">
                          {included ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                              <Check className="h-3.5 w-3.5" />
                              Included
                            </span>
                          ) : (
                            <span className="text-[#64748B]">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
